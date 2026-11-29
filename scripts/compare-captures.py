from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageChops

IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp"}


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Compara dos juegos de capturas E2E e imprime una tabla Markdown."
    )
    parser.add_argument("before", type=Path, help="carpeta con las capturas de antes")
    parser.add_argument("after", type=Path, help="carpeta con las capturas de después")
    parser.add_argument("--out", type=Path, help="carpeta donde guardar las imágenes diff")
    parser.add_argument(
        "--threshold",
        type=float,
        default=0.0,
        help="%% mínimo de píxeles distintos para marcar una captura como cambiada",
    )
    return parser


def collect(folder: Path) -> dict[str, Path]:
    return {
        path.name: path
        for path in folder.iterdir()
        if path.is_file() and path.suffix.lower() in IMAGE_SUFFIXES
    }


def count_changed_pixels(before: Image.Image, after: Image.Image) -> int:
    difference = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
    red, green, blue = difference.split()
    peak = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    return sum(peak.histogram()[1:])


def save_amplified_diff(difference: Image.Image, destination: Path) -> None:
    amplified = difference.point(lambda value: min(255, value * 8))
    amplified.save(destination)


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    if not args.before.is_dir():
        parser.error(f"La carpeta de antes no existe: {args.before}")
    if not args.after.is_dir():
        parser.error(f"La carpeta de después no existe: {args.after}")
    if args.threshold < 0:
        parser.error("--threshold no puede ser negativo")

    before = collect(args.before)
    after = collect(args.after)
    if args.out is not None:
        args.out.mkdir(parents=True, exist_ok=True)

    rows: list[str] = []
    changed = 0
    for name in sorted({*before, *after}):
        if name not in before:
            rows.append(f"| {name} | — | — | — (falta en antes) |")
            continue
        if name not in after:
            rows.append(f"| {name} | — | — | — (falta en después) |")
            continue

        with Image.open(before[name]) as first, Image.open(after[name]) as second:
            first_size = f"{first.width}×{first.height}"
            second_size = f"{second.width}×{second.height}"
            if first.size != second.size:
                rows.append(
                    f"| {name} | {first_size} | {second_size} | — (tamaño distinto) |"
                )
                continue

            difference = ImageChops.difference(first.convert("RGB"), second.convert("RGB"))
            total = first.width * first.height
            percentage = 100.0 * count_changed_pixels(first, second) / total
            is_changed = percentage > 0 and percentage >= args.threshold
            label = f"{percentage:.2f} %" + (" (cambió)" if is_changed else "")
            rows.append(f"| {name} | {first_size} | {second_size} | {label} |")
            if is_changed:
                changed += 1
                if args.out is not None:
                    save_amplified_diff(difference, args.out / f"diff-{name}")

    print("| captura | tamaño antes | tamaño después | % píxeles distintos |")
    print("| --- | --- | --- | --- |")
    for row in rows:
        print(row)
    print(f"\nResumen: {changed} de {len(rows)} capturas cambiaron (umbral {args.threshold:g} %).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

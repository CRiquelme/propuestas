type RgbLinear = readonly [number, number, number];

const OKLCH = /^oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*[0-9.]+%?)?\s*\)$/i;
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function clamp(channel: number): number {
  return Math.min(1, Math.max(0, channel));
}

function toLinear(channel: number): number {
  const normalized = clamp(channel);
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function oklchToLinear(lightness: number, chroma: number, hueDegrees: number): RgbLinear {
  const radians = (hueDegrees * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

function parseColor(color: string): RgbLinear {
  const value = color.trim();
  const oklch = OKLCH.exec(value);
  if (oklch) {
    const lightness = oklch[1];
    const chroma = Number(oklch[2]);
    const hue = Number(oklch[3]);
    if (!lightness || Number.isNaN(chroma) || Number.isNaN(hue)) {
      throw new Error(`Color oklch inválido: ${color}`);
    }
    return oklchToLinear(
      lightness.endsWith("%") ? Number.parseFloat(lightness) / 100 : Number(lightness),
      chroma,
      hue,
    );
  }

  const hex = HEX.exec(value);
  if (hex?.[1]) {
    const digits =
      hex[1].length === 3
        ? hex[1]
            .split("")
            .map((digit) => digit + digit)
            .join("")
        : hex[1];
    return [
      toLinear(Number.parseInt(digits.slice(0, 2), 16) / 255),
      toLinear(Number.parseInt(digits.slice(2, 4), 16) / 255),
      toLinear(Number.parseInt(digits.slice(4, 6), 16) / 255),
    ];
  }

  throw new Error(`Color no soportado por theme-contrast: ${color}`);
}

function luminance(color: string): number {
  const [red, green, blue] = parseColor(color);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground: string, background: string): number {
  const first = luminance(foreground);
  const second = luminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

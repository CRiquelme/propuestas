import { describe, expect, it } from "vitest";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";
import { commonCopy } from "./copy";

type CopyFiles = Record<string, unknown>;

function normalizePath(path: string): string {
  return path.replace(/^(\.{1,2}\/)+/, "").replace(/^src\//, "");
}

export function isCopyModulePath(path: string): boolean {
  const clean = normalizePath(path);
  if (/\.test\.(ts|tsx|mjs)$/.test(clean)) return false;
  if (["copy.ts", "lib/copy.ts", "shared/copy/copy.ts"].includes(clean)) return true;
  if (/^features\/[^/]+\/lib\/[^/]+-copy\.ts$/.test(clean)) return true;
  if (/^features\/[^/]+\/lib\/copy\/[^/]+-copy\.ts$/.test(clean)) return true;
  return /^features\/[^/]+\/lib\/copy\/[^/]+\.ts$/.test(clean);
}

function collectStrings(value: unknown, out: Set<string>): void {
  if (typeof value === "string") {
    if (value.trim() !== "") out.add(value);
    return;
  }
  if (typeof value === "function") return;
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return;
  }
  if (typeof value === "object" && value !== null) {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
}

export function findCopyIssues(files: CopyFiles): string[] {
  const selected = Object.entries(files).filter(([path]) => isCopyModulePath(path));
  const shared = new Set<string>();
  for (const [path, module] of selected) {
    if (["copy.ts", "lib/copy.ts", "shared/copy/copy.ts"].includes(normalizePath(path))) {
      collectStrings(module, shared);
    }
  }

  const seen = new Map<string, string>();
  const issues: string[] = [];
  for (const [path, module] of selected) {
    const strings = new Set<string>();
    collectStrings(module, strings);
    for (const text of strings) {
      if (text.startsWith("Cargando")) {
        issues.push(`${path}: «${text}» empieza con «Cargando»; usa Skeleton`);
      }
      const first = seen.get(text);
      if (first !== undefined && first !== path && !shared.has(text)) {
        issues.push(`${path}: «${text}» ya está en ${first}; muévelo a commonCopy`);
      } else if (first === undefined) {
        seen.set(text, path);
      }
    }
  }
  return issues;
}

const loaded = import.meta.glob<Record<string, unknown>>(
  ["./copy.ts", "../../features/*/lib/copy/*.ts", "!../../features/*/lib/copy/*.test.ts"],
  { eager: true },
);

const realFiles: CopyFiles = Object.fromEntries(
  Object.entries(loaded).filter(([path]) => isCopyModulePath(path)),
);

describe("copy real de la aplicación", () => {
  it("no define eyebrow ni subtítulos de relleno", () => {
    expect(commonCopy).not.toHaveProperty("tagline");
    expect(workspaceCopy).not.toHaveProperty("pageDescription");
    expect(editorCopy).not.toHaveProperty("eyebrow");
    expect(editorCopy).not.toHaveProperty("pageDescription");
  });

  it("no repite textos entre archivos ni usa «Cargando»", () => {
    expect(Object.keys(realFiles).length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(realFiles).some((path) => path.includes(".test."))).toBe(false);
    expect(findCopyIssues(realFiles).join("\n")).toBe("");
  });
});

describe("findCopyIssues", () => {
  it("marca un texto repetido en dos archivos de copy distintos", () => {
    const issues = findCopyIssues({
      "features/a/lib/copy/one.ts": { save: "Guardar" },
      "features/b/lib/copy/two.ts": { submit: "Guardar" },
    });
    expect(issues.some((issue) => issue.includes("ya está en"))).toBe(true);
  });

  it("deja pasar un texto compartido desde commonCopy", () => {
    expect(
      findCopyIssues({
        "./copy.ts": { commonCopy: { createAccount: "Crear cuenta" } },
        "features/auth/lib/copy/auth-copy.ts": { title: "Crear cuenta" },
      }),
    ).toHaveLength(0);
  });

  it("deja pasar un texto repetido dentro de un mismo archivo", () => {
    expect(
      findCopyIssues({
        "features/a/lib/copy/one.ts": { save: "Guardar", confirm: "Guardar" },
      }),
    ).toHaveLength(0);
  });

  it("marca «Cargando sesión…»", () => {
    const issues = findCopyIssues({
      "features/auth/lib/auth-copy.ts": { loading: "Cargando sesión…" },
    });
    expect(issues.some((issue) => issue.includes("empieza con «Cargando»"))).toBe(true);
  });

  it("deja pasar «Creando…»", () => {
    expect(
      findCopyIssues({
        "features/proposals/lib/copy/sidebar.ts": { creating: "Creando…" },
      }),
    ).toHaveLength(0);
  });

  it("recorre objetos y arrays e ignora funciones", () => {
    expect(
      findCopyIssues({
        "features/a/lib/copy/one.ts": {
          label: (name: string) => `Quitar ${name}`,
          nested: { values: ["Único"] },
        },
      }),
    ).toHaveLength(0);
  });

  it("excluye los tests de copy del conjunto de archivos de copy", () => {
    expect(isCopyModulePath("../features/proposals/lib/copy/copy.test.ts")).toBe(false);
    expect(isCopyModulePath("../features/auth/lib/auth-copy.test.ts")).toBe(false);
    expect(isCopyModulePath("../features/proposals/lib/copy/editor.ts")).toBe(true);
  });
});

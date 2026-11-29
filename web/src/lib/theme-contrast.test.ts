import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./theme-contrast";

type Theme = "light" | "dark";
type Tokens = Record<string, string>;

const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

function readTokens(theme: Theme): Tokens {
  const selector = theme === "light" ? ":root" : "\\.dark";
  const block = new RegExp(`${selector}\\s*\\{([^}]*)\\}`).exec(css)?.[1];
  if (!block) throw new Error(`No se encontró el bloque ${selector} en globals.css`);

  const tokens: Tokens = {};
  block.split(";").forEach((declaration) => {
    const match = /^\s*(--[\w-]+)\s*:\s*(.+?)\s*$/.exec(declaration);
    if (match?.[1] && match[2]) tokens[match[1].slice(2)] = match[2];
  });
  return tokens;
}

function token(tokens: Tokens, name: string): string {
  const value = tokens[name];
  if (!value) throw new Error(`Falta el token --${name} en globals.css`);
  return value;
}

function pairs(theme: Theme, tokens: Tokens): Array<[string, string, string]> {
  const fondo = token(tokens, "background");
  const fondoDestructivo = theme === "light" ? "oklch(1 0 0)" : fondo;
  return [
    ["foreground/background", token(tokens, "foreground"), fondo],
    ["card-foreground/card", token(tokens, "card-foreground"), token(tokens, "card")],
    ["popover-foreground/popover", token(tokens, "popover-foreground"), token(tokens, "popover")],
    ["primary-foreground/primary", token(tokens, "primary-foreground"), token(tokens, "primary")],
    [
      "secondary-foreground/secondary",
      token(tokens, "secondary-foreground"),
      token(tokens, "secondary"),
    ],
    ["muted-foreground/background", token(tokens, "muted-foreground"), fondo],
    ["accent-foreground/accent", token(tokens, "accent-foreground"), token(tokens, "accent")],
    ["destructive", token(tokens, "destructive"), fondoDestructivo],
    ["warning-foreground/warning", token(tokens, "warning-foreground"), token(tokens, "warning")],
    ["sidebar-foreground/sidebar", token(tokens, "sidebar-foreground"), token(tokens, "sidebar")],
    [
      "sidebar-muted-foreground/sidebar",
      token(tokens, "sidebar-muted-foreground"),
      token(tokens, "sidebar"),
    ],
  ];
}

describe("contrastRatio", () => {
  it("da 21:1 para blanco sobre negro", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 6);
  });

  it("acepta un gris limítrofe (#767676 sobre blanco)", () => {
    const ratio = contrastRatio("#767676", "#ffffff");
    expect(ratio).toBeGreaterThan(4.5);
    expect(ratio).toBeLessThan(4.6);
  });

  it("marca como insuficiente un gris claro sobre blanco", () => {
    expect(contrastRatio("#dddddd", "#ffffff")).toBeLessThan(4.5);
  });
});

describe("candado de contraste del tema", () => {
  (["light", "dark"] as const).forEach((theme) => {
    it(`cumple AA en los pares del tema ${theme}`, () => {
      const tokens = readTokens(theme);
      const fallos = pairs(theme, tokens)
        .map(([nombre, foreground, background]) => ({
          nombre,
          ratio: contrastRatio(foreground, background),
        }))
        .filter(({ ratio }) => ratio < 4.5)
        .map(({ nombre, ratio }) => `${nombre}: ${ratio.toFixed(2)}:1`);
      expect(fallos).toEqual([]);
    });

    it(`mantiene warning a al menos 3:1 del fondo en ${theme}`, () => {
      const tokens = readTokens(theme);
      expect(
        contrastRatio(token(tokens, "warning"), token(tokens, "background")),
      ).toBeGreaterThanOrEqual(3);
    });
  });

  it("reevalúa el tema completo al cambiar un token", () => {
    const original = readTokens("light");
    const estropeado: Tokens = { ...original, "muted-foreground": "oklch(0.95 0 0)" };
    const ratio = contrastRatio(
      token(estropeado, "muted-foreground"),
      token(estropeado, "background"),
    );
    expect(ratio).toBeLessThan(4.5);
    expect(
      contrastRatio(token(original, "muted-foreground"), token(original, "background")),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

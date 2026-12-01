import { messages } from "@/i18n/es";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/shared/format/theme-contrast";
import { TrialBanner } from "./trial-banner";

type Theme = "light" | "dark";
type Tokens = Record<string, string>;

const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const html = renderToStaticMarkup(createElement(TrialBanner));

function readTokens(theme: Theme): Tokens {
  const selector = theme === "light" ? ":root" : "\\.dark";
  const block = new RegExp(`${selector}\\s*\\{([^}]*)\\}`).exec(css)?.[1];
  if (!block) throw new Error(`No se encontró el bloque ${theme} en globals.css`);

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

describe("TrialBanner", () => {
  it("pinta la franja con tokens del tema y el botón estándar secondary", () => {
    expect(html).toContain("bg-warning");
    expect(html).toContain("text-warning-foreground");
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('href="/register"');
    expect(html).toContain(messages.proposals.trial.banner);
    expect(html).toContain(messages.common.createAccount);
    expect(html).not.toMatch(/amber-|rgb\(|#[0-9a-f]{3,8}/i);
    expect(html).not.toContain("fixed");
    expect(html).toContain("shrink-0");
  });

  (["light", "dark"] as const).forEach((theme) => {
    it(`cumple AA en la franja y en el botón en ${theme}`, () => {
      const tokens = readTokens(theme);
      expect(
        contrastRatio(token(tokens, "warning-foreground"), token(tokens, "warning")),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(token(tokens, "secondary-foreground"), token(tokens, "secondary")),
      ).toBeGreaterThanOrEqual(4.5);
    });
  });
});

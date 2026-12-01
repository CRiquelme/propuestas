import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Text } from "./text";
import type { TextElement, TextProps, TextVariant } from "@/types";

const variants: Array<[TextVariant, string]> = [
  ["body", ""],
  ["eyebrow", "text-sm font-medium text-muted-foreground"],
  ["title", "font-heading text-2xl font-semibold tracking-tight"],
  ["heading", "font-heading text-xl font-semibold"],
  ["section", "font-heading text-lg font-semibold"],
  ["strong", "text-sm font-semibold"],
  ["muted", "text-sm text-muted-foreground"],
  ["value", "font-semibold"],
  ["error", "text-sm text-destructive"],
];

const elements: TextElement[] = ["p", "span", "h1", "h2", "h3", "h4", "dt", "dd"];
const quote = String.fromCharCode(34);

function render(variant: TextVariant, as: TextElement = "p", id = "texto"): string {
  const props: TextProps = { variant, as, id, children: "Contenido" };
  return renderToStaticMarkup(createElement(Text, props));
}

describe("Text", () => {
  it("aplica la clase correspondiente a cada variante", () => {
    variants.forEach(([variant, className]) => {
      expect(render(variant)).toContain("class=" + quote + className + quote);
    });
  });

  it("usa la fuente de títulos solo en title, heading y section", () => {
    const titulos: TextVariant[] = ["title", "heading", "section"];
    variants.forEach(([variant]) => {
      expect(render(variant).includes("font-heading")).toBe(titulos.includes(variant));
    });
  });

  it("cambia la etiqueta con as y conserva el id", () => {
    elements.forEach((as) => {
      const html = render("body", as, "etiqueta");
      expect(html.startsWith("<" + as + " ")).toBe(true);
      expect(html).toContain("id=" + quote + "etiqueta" + quote);
    });
  });

  it("pone role=alert y aria-live=polite solo en la variante error", () => {
    expect(render("error")).toContain("aria-live=" + quote + "polite" + quote);
    expect(render("error")).toContain("role=" + quote + "alert" + quote);
    variants
      .filter(([variant]) => variant !== "error")
      .forEach(([variant]) => {
        expect(render(variant)).not.toContain("role=" + quote + "alert" + quote);
        expect(render(variant)).not.toContain("aria-live=");
      });
  });
});

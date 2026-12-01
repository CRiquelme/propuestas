import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SelectField } from "./select-field";
import type { SelectFieldProps } from "@/types";

const options = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];

function render(props: Omit<SelectFieldProps, "options" | "onValueChange">) {
  return renderToStaticMarkup(
    createElement(SelectField, { ...props, options, onValueChange: vi.fn() }),
  );
}

describe("SelectField", () => {
  it("asocia etiqueta y select, y ocupa el ancho disponible", () => {
    const html = render({ id: "kind", label: "Tipo", value: "a" });

    expect(html).toContain('for="kind"');
    expect(html).toContain(">Tipo</label>");
    expect(html).toContain('id="kind"');
    expect(html).toContain('aria-label="Tipo"');
    expect(html).toContain('data-slot="native-select-wrapper"');
    expect(html).toContain("[&amp;_[data-slot=native-select-wrapper]]:w-full");
  });

  it("oculta la etiqueta con sr-only cuando hideLabel es verdadero", () => {
    const html = render({ id: "kind", label: "Tipo", value: "a", hideLabel: true });

    expect(html).toContain("sr-only");
    expect(html).toContain(">Tipo</label>");
  });

  it("marca aria-invalid y muestra error con role=alert", () => {
    const html = render({
      id: "kind",
      label: "Tipo",
      value: "a",
      ariaInvalid: true,
      error: "Dato inválido",
    });

    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("Dato inválido");
  });

  it("propaga disabled al select", () => {
    const html = render({ id: "kind", label: "Tipo", value: "a", disabled: true });

    expect(html).toContain("disabled");
  });
});

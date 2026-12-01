import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";
import type { FormFieldProps } from "@/types";

const control = createElement("input", { id: "applicant", name: "applicant" });

type RenderProps = Omit<FormFieldProps, "children">;

function render(props: RenderProps) {
  const fieldProps: FormFieldProps = { ...props, children: control };
  return renderToStaticMarkup(createElement(FormField, fieldProps));
}

describe("FormField", () => {
  it("asocia la etiqueta con el control mediante htmlFor", () => {
    const html = render({ id: "applicant", label: "Solicitante" });

    expect(html).toContain('for="applicant"');
    expect(html).toContain(">Solicitante</label>");
    expect(html).toContain('id="applicant"');
    expect(html).toContain("flex flex-col gap-2");
  });

  it("oculta la etiqueta con sr-only cuando hideLabel es verdadero", () => {
    const html = render({ id: "applicant", label: "Solicitante", hideLabel: true });

    expect(html).toContain("sr-only");
    expect(html).toContain(">Solicitante</label>");
  });

  it("muestra el error con role=alert debajo del control", () => {
    const html = render({ id: "applicant", label: "Solicitante", error: "Dato inválido" });

    expect(html).toContain('role="alert"');
    expect(html).toContain("text-sm text-destructive");
    expect(html).toContain("Dato inválido");
    expect(html.indexOf("Dato inválido")).toBeGreaterThan(html.indexOf('id="applicant"'));
  });

  it("no renderiza alertas cuando no hay error", () => {
    const html = render({ id: "applicant", label: "Solicitante", error: null });

    expect(html).not.toContain('role="alert"');
  });
});

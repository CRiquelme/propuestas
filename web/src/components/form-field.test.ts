import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";
import type { FormFieldControlProps, FormFieldProps } from "@/types";

function render(
  props: Omit<FormFieldProps, "children">,
  child: (control: FormFieldControlProps) => ReturnType<typeof createElement>,
) {
  const fieldProps: FormFieldProps = { ...props, children: child };
  return renderToStaticMarkup(createElement(FormField, fieldProps));
}

describe("FormField", () => {
  it("asocia la etiqueta con el control mediante htmlFor", () => {
    const html = render({ id: "applicant", label: "Solicitante" }, ({ invalid, describedBy }) =>
      createElement("input", {
        id: "applicant",
        name: "applicant",
        "aria-invalid": invalid || undefined,
        "aria-describedby": describedBy,
      }),
    );

    expect(html).toContain('for="applicant"');
    expect(html).toContain(">Solicitante</label>");
    expect(html).toContain('id="applicant"');
    expect(html).toContain("flex flex-col gap-2");
  });

  it("oculta la etiqueta con sr-only cuando hideLabel es verdadero", () => {
    const html = render({ id: "applicant", label: "Solicitante", hideLabel: true }, () =>
      createElement("input", { id: "applicant" }),
    );

    expect(html).toContain("sr-only");
    expect(html).toContain(">Solicitante</label>");
  });

  it("con error marca aria-invalid, describedby, label roja y mensaje despues del input", () => {
    const html = render(
      { id: "applicant", label: "Solicitante", error: "Dato inválido" },
      ({ invalid, describedBy }) =>
        createElement("input", {
          id: "applicant",
          "aria-invalid": invalid || undefined,
          "aria-describedby": describedBy,
        }),
    );

    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="applicant-error"');
    expect(html).toContain('id="applicant-error"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("text-sm text-destructive");
    expect(html).toContain("text-destructive");
    expect(html).toContain("Dato inválido");
    expect(html.indexOf("Dato inválido")).toBeGreaterThan(html.indexOf('id="applicant"'));
    expect(html.indexOf("text-destructive")).toBeGreaterThan(-1);
  });

  it("sin error no expone aria-invalid ni describedby ni alert", () => {
    const html = render(
      { id: "applicant", label: "Solicitante", error: null },
      ({ invalid, describedBy }) =>
        createElement("input", {
          id: "applicant",
          "aria-invalid": invalid || undefined,
          "aria-describedby": describedBy,
        }),
    );

    expect(html).not.toContain("aria-invalid");
    expect(html).not.toContain("aria-describedby");
    expect(html).not.toContain('role="alert"');
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProposalTitle } from "./proposal-title";

function render(editing: boolean) {
  return renderToStaticMarkup(
    createElement(ProposalTitle, {
      title: "Propuesta de prueba",
      editing,
      onChange: vi.fn(),
      onStartEdit: vi.fn(),
      onFinishEdit: vi.fn(),
    }),
  );
}

describe("ProposalTitle", () => {
  it("muestra el título como encabezado con botón de lápiz en lectura", () => {
    const html = render(false);
    expect(html).toContain("<h2");
    expect(html).toContain("Propuesta de prueba");
    expect(html).toContain('aria-label="Editar título"');
    expect(html).not.toContain("proposal-title");
  });

  it("muestra el input accesible y limitado a 255 caracteres al editar", () => {
    const html = render(true);
    expect(html).toContain('id="proposal-title"');
    expect(html).toContain('aria-label="Título"');
    expect(html).toContain('maxLength="255"');
    expect(html).not.toContain("Editar título");
  });

  it("no roba el foco al empezar a editar", () => {
    expect(render(true)).not.toContain("autofocus");
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { messages } from "@/i18n/es";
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
    expect(html).toContain("<h1");
    expect(html).toContain("Propuesta de prueba");
    expect(html).toContain('aria-label="Editar título"');
    expect(html).not.toContain("proposal-title");
    expect(html).not.toContain(`aria-label="${messages.editor.header.saveTitle}"`);
  });

  it("muestra el input accesible y limitado a 255 caracteres al editar", () => {
    const html = render(true);
    expect(html).toContain('id="proposal-title"');
    expect(html).toContain('aria-label="Título"');
    expect(html).toContain('maxLength="255"');
    expect(html).not.toContain("Editar título");
    expect(html).toContain("h-12");
    expect(html).toContain("text-2xl");
    expect(html).toContain("font-heading");
    expect(html).toContain("min-w-[16rem]");
    expect(html).toContain(`aria-label="${messages.editor.header.saveTitle}"`);
  });

  it("no roba el foco al empezar a editar", () => {
    expect(render(true)).not.toContain("autofocus");
  });
});

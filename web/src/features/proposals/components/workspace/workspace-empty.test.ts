import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WorkspaceEmpty } from "./workspace-empty";

describe("WorkspaceEmpty", () => {
  it("pinta el estado vacío sin Card ni borde", () => {
    const html = renderToStaticMarkup(
      createElement(WorkspaceEmpty, {
        title: "Selecciona una propuesta o crea una nueva",
        showCreateError: false,
      }),
    );
    const quote = String.fromCharCode(34);
    const classes = [...html.matchAll(/class=(.)(.*?)\1/g)].flatMap((match) =>
      (match[2] ?? "").split(" "),
    );

    expect(html).toContain("Selecciona una propuesta o crea una nueva");
    expect(html).toContain(workspaceEmptyDescription());
    expect(html).not.toContain("data-slot=" + quote + "card" + quote);
    expect(html).not.toContain("data-slot=" + quote + "card-content" + quote);
    expect(classes).not.toContain("border");
    expect(classes).not.toContain("ring-1");
    expect(classes.some((className) => className.startsWith("border-"))).toBe(false);
  });
});

function workspaceEmptyDescription(): string {
  return "Crea una propuesta desde la barra lateral para comenzar a cotizar.";
}

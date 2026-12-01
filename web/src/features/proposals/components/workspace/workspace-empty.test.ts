import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StateView } from "@/components/state-view";
import type { ViewMap } from "@/types";
import { WorkspaceEmpty } from "./workspace-empty";

const emptyState = "empty" as const;
const emptyViews: ViewMap<typeof emptyState, object> = {
  empty: () =>
    createElement(WorkspaceEmpty, {
      title: "Selecciona una propuesta o crea una nueva",
      showCreateError: false,
    }),
};

describe("WorkspaceEmpty", () => {
  it("pinta el estado vacío sin Card ni borde", () => {
    const html = renderToStaticMarkup(
      createElement(WorkspaceEmpty, {
        title: "Selecciona una propuesta o crea una nueva",
        showCreateError: false,
      }),
    );

    expect(html).toContain("Selecciona una propuesta o crea una nueva");
    expect(html).toContain(workspaceEmptyDescription());
    expectNoCardOrBorder(html);
  });

  it("StateView pinta el estado vacío sin Card ni borde", () => {
    const html = renderToStaticMarkup(
      createElement(StateView<typeof emptyState, object>, {
        state: emptyState,
        views: emptyViews,
        props: {},
      }),
    );

    expect(html).toContain("Selecciona una propuesta o crea una nueva");
    expectNoCardOrBorder(html);
  });
});

function expectNoCardOrBorder(html: string): void {
  const quote = String.fromCharCode(34);
  const classes = [...html.matchAll(/class=(.)(.*?)\1/g)].flatMap((match) =>
    (match[2] ?? "").split(" "),
  );

  expect(html).not.toContain("data-slot=" + quote + "card" + quote);
  expect(html).not.toContain("data-slot=" + quote + "card-content" + quote);
  expect(classes).not.toContain("border");
  expect(classes).not.toContain("ring-1");
  expect(classes.some((className) => className.startsWith("border-"))).toBe(false);
}

function workspaceEmptyDescription(): string {
  return "Crea una propuesta desde la barra lateral para comenzar a cotizar.";
}

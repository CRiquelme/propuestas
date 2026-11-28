import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StateView, type ViewMap } from "./state-view";

type State = "loading" | "ready";
type Props = { name: string };

const views: ViewMap<State, Props> = {
  loading: () => createElement("p", null, "cargando"),
  ready: ({ name }) => createElement("p", null, "hola " + name),
};

function render(state: State): string {
  return renderToStaticMarkup(
    createElement(StateView<State, Props>, {
      state,
      views,
      props: { name: "Ana" },
    }),
  );
}

describe("StateView", () => {
  it("pinta la vista del estado indicado y le pasa las props", () => {
    expect(render("loading")).toBe("<p>cargando</p>");
    expect(render("ready")).toBe("<p>hola Ana</p>");
  });
});

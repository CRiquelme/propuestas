import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StateView } from "./state-view";
import type { ViewMap } from "@/types";

type State = "loading" | "ready";
type Props = { name: string };
type BodyState = Exclude<State, "loading">;
type BodyProps = Omit<Props, "view"> & { view: BodyState };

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

  it("acepta un mapa de estados acotados con props más estrechos", () => {
    const bodyViews: ViewMap<BodyState, BodyProps> = {
      ready: ({ name }) => createElement("p", null, `hola ${name}`),
    };
    const body = renderToStaticMarkup(
      createElement(StateView<BodyState, BodyProps>, {
        state: "ready",
        views: bodyViews,
        props: { view: "ready", name: "Ana" },
      }),
    );
    expect(body).toBe("<p>hola Ana</p>");
  });
});

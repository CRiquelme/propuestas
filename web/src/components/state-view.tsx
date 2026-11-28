import { createElement, type ComponentType } from "react";

export type ViewMap<State extends string, Props extends object> = Record<
  State,
  ComponentType<Props>
>;

type StateViewProps<State extends string, Props extends object> = {
  state: State;
  views: ViewMap<State, Props>;
  props: Props;
};

// Un solo punto donde se elige la vista: el mapa es `Record`, así que sumar un estado
// (loading, error, empty, ready, …) obliga a darle su componente y nadie escribe `if`.
export function StateView<State extends string, Props extends object>({
  state,
  views,
  props,
}: StateViewProps<State, Props>) {
  return createElement(views[state], props);
}

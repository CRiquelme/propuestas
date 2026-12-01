import type { StateViewProps } from "@/types";
import { createElement, type ReactNode } from "react";

// El `view` del props acota el componente de cada estado: un mapa de cuerpo puede
// declarar solo sus estados y el shell se comporta como una vista más del mapa principal.
export function StateView<State extends string, Props extends object>(
  props: StateViewProps<State, Props>,
): ReactNode;
export function StateView(props: StateViewProps<string, object>): ReactNode {
  const { state, views, props: viewProps } = props;
  const View = views[state];
  if (View === undefined) throw new Error(`No hay vista para el estado ${state}.`);
  return createElement(View, viewProps);
}

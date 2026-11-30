export type WorkspaceViewState = "loading" | "empty" | "ready";
export type WorkspaceBodyState = Exclude<WorkspaceViewState, "loading">;

// Para sumar un estado (p. ej. "error") basta con agregarlo a la unión y al Record del mapa:
// el mapa obliga a darle una vista y ningún componente necesita escribir un if.
export function resolveWorkspaceView({
  authLoading,
  hasSelection,
}: {
  authLoading: boolean;
  hasSelection: boolean;
}): WorkspaceViewState {
  if (authLoading) return "loading";
  return hasSelection ? "ready" : "empty";
}

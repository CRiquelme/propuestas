import { describe, expect, it } from "vitest";
import { resolveWorkspaceView } from "./workspace-view";

describe("resolveWorkspaceView", () => {
  it("resuelve carga, selección y lista vacía", () => {
    expect(resolveWorkspaceView({ authLoading: true, hasSelection: false })).toBe("loading");
    expect(resolveWorkspaceView({ authLoading: false, hasSelection: true })).toBe("ready");
    expect(resolveWorkspaceView({ authLoading: false, hasSelection: false })).toBe("empty");
  });

  it("da prioridad a la carga aunque ya haya una selección", () => {
    expect(resolveWorkspaceView({ authLoading: true, hasSelection: true })).toBe("loading");
  });
});

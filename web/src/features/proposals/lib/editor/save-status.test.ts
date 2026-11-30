import { describe, expect, it } from "vitest";
import { SAVE_STATUS } from "@/features/proposals/lib/editor/save-status";
import type { SaveState } from "@/features/proposals/types";

const states: SaveState[] = ["saving", "saved", "error"];

describe("SAVE_STATUS", () => {
  it("cubre cada SaveState con su etiqueta y tono exactos", () => {
    expect(SAVE_STATUS.saved).toEqual({ label: "Guardado", tone: "ok", canRetry: false });
    expect(SAVE_STATUS.saving).toEqual({ label: "Guardando", tone: "busy", canRetry: false });
    expect(SAVE_STATUS.error).toEqual({ label: "Error", tone: "error", canRetry: true });
    expect(Object.keys(SAVE_STATUS).sort()).toEqual([...states].sort());
  });

  it("solo permite reintentar en error", () => {
    expect(states.filter((state) => SAVE_STATUS[state].canRetry)).toEqual(["error"]);
  });
});

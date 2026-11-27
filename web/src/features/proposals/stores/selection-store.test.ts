import { beforeEach, describe, expect, it } from "vitest";
import { useSelectionStore } from "./selection-store";

beforeEach(() => {
  useSelectionStore.getState().reset();
});

describe("useSelectionStore", () => {
  it("empieza sin selección forzada", () => {
    expect(useSelectionStore.getState().overrideId).toBeUndefined();
  });

  it("select fija la propuesta elegida", () => {
    useSelectionStore.getState().select(7);
    expect(useSelectionStore.getState().overrideId).toBe(7);
  });

  it("clear deja la selección vacía sin volver al recuerdo", () => {
    useSelectionStore.getState().select(7);
    useSelectionStore.getState().clear();
    expect(useSelectionStore.getState().overrideId).toBeNull();
  });

  it("reset devuelve el estado inicial", () => {
    useSelectionStore.getState().select(7);
    useSelectionStore.getState().reset();
    expect(useSelectionStore.getState().overrideId).toBeUndefined();
  });
});

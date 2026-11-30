import { describe, expect, it } from "vitest";
import { resolveSelectedId } from "./selection";

const base = {
  trial: false,
  overrideId: undefined,
  pendingRequest: null,
  rememberedId: 42,
};

describe("resolveSelectedId", () => {
  it("en modo prueba usa solo la selección de la sesión", () => {
    expect(resolveSelectedId({ ...base, trial: true, overrideId: 7 })).toBe(7);
    expect(resolveSelectedId({ ...base, trial: true, overrideId: null })).toBeNull();
    expect(resolveSelectedId({ ...base, trial: true, overrideId: undefined })).toBe(42);
  });

  it("el override manda aunque haya petición pendiente y recuerdo", () => {
    expect(
      resolveSelectedId({ ...base, overrideId: 7, pendingRequest: { kind: "id", id: 9 } }),
    ).toBe(7);
    expect(
      resolveSelectedId({ ...base, overrideId: null, pendingRequest: { kind: "id", id: 9 } }),
    ).toBeNull();
  });

  it("la petición pendiente manda sobre el recuerdo", () => {
    expect(resolveSelectedId({ ...base, pendingRequest: { kind: "id", id: 9 } })).toBe(9);
  });

  it("una petición pendiente inválida deja la selección vacía", () => {
    expect(resolveSelectedId({ ...base, pendingRequest: { kind: "invalid" } })).toBeNull();
  });

  it("sin override ni petición se usa el id recordado", () => {
    expect(resolveSelectedId(base)).toBe(42);
    expect(resolveSelectedId({ ...base, rememberedId: null })).toBeNull();
  });
});

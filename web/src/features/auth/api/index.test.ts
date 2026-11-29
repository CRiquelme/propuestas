import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser, login } from "./index";

const user = { id: 1, name: "Ana", email: "ana@example.cl" };

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function fetchMock(payload: unknown, status = 200) {
  return vi.fn((url: string) =>
    url.includes("csrf-cookie")
      ? Promise.resolve(new Response(null, { status: 204 }))
      : Promise.resolve(jsonResponse(payload, status)),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("contrato del API de auth", () => {
  it("devuelve el usuario cuando la respuesta es válida", async () => {
    vi.stubGlobal("fetch", fetchMock({ data: user }));

    await expect(login("https://api.test", user.email, "clave1234")).resolves.toEqual(user);
    await expect(getCurrentUser("https://api.test")).resolves.toEqual(user);
  });

  it("falla si el usuario recibido no cumple el contrato", async () => {
    vi.stubGlobal("fetch", fetchMock({ data: { id: "1", name: "Ana" } }));

    await expect(login("https://api.test", user.email, "clave1234")).rejects.toThrow(
      "Respuesta inesperada del servidor.",
    );
  });
});

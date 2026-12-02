import { z } from "zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiValidationError,
  apiResponseSchema,
  request,
  TITLE_TOO_LONG_MESSAGE,
  titleTooLongError,
} from "./api-request";

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const item = z.object({ id: z.number().int(), name: z.string() });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("contrato del cliente API", () => {
  it("devuelve el payload validado con safeParse", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(jsonResponse({ data: { id: 1, name: "Ana" }, extra: true }));
    vi.stubGlobal("fetch", fetch);

    await expect(request("/api/me", {}, apiResponseSchema(item))).resolves.toEqual({
      data: { id: 1, name: "Ana" },
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/me",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("rechaza una respuesta que no cumple el contrato", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ data: { id: "1" } })));

    await expect(request("/api/me", {}, apiResponseSchema(item))).rejects.toThrow(
      "Respuesta inesperada del servidor.",
    );
  });

  it("conserva los mensajes de error mapeados", async () => {
    const payload = { errors: { title: ["debe tener 255 caracteres"] } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(payload, 422)));

    await expect(request("/api/proposals", {}, item, titleTooLongError)).rejects.toThrow(
      TITLE_TOO_LONG_MESSAGE,
    );
  });

  it("lanza ApiValidationError con fieldErrors ante 422 con errors", async () => {
    const payload = {
      message: "The given data was invalid.",
      errors: { email: ["Ese correo ya está registrado."], name: ["Escribe tu nombre."] },
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(payload, 422)));

    const error = await request("/api/register", {}, item).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiValidationError);
    if (error instanceof ApiValidationError) {
      expect(error.fieldErrors).toEqual({
        email: "Ese correo ya está registrado.",
        name: "Escribe tu nombre.",
      });
    }
  });

  it("mantiene Error con message ante 422 sin errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ message: "Correo o contraseña incorrectos" }, 422)),
    );

    await expect(request("/api/login", {}, item)).rejects.toThrow(
      "Correo o contraseña incorrectos",
    );
  });
});

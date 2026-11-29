import { z } from "zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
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
});

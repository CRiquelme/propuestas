import { describe, expect, it } from "vitest";
import { PENDING_OPEN_COOKIE, parsePendingOpenRequest } from "./pending-open-cookie";

describe("cookie de ruta antigua", () => {
  it("lee el id pedido entre las cookies", () => {
    expect(
      parsePendingOpenRequest(`XSRF-TOKEN=abc; ${PENDING_OPEN_COOKIE}=42; laravel_session=xyz`),
    ).toEqual({ kind: "id", id: 42 });
  });

  it("marca los ids inválidos para que no se reabra el recuerdo", () => {
    expect(parsePendingOpenRequest(`${PENDING_OPEN_COOKIE}=0`)).toEqual({ kind: "invalid" });
    expect(parsePendingOpenRequest(`${PENDING_OPEN_COOKIE}=invalid`)).toEqual({ kind: "invalid" });
  });

  it("distingue una cookie ausente de un intento inválido", () => {
    expect(parsePendingOpenRequest("XSRF-TOKEN=abc")).toBeNull();
    expect(parsePendingOpenRequest("")).toBeNull();
  });
});

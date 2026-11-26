import { describe, expect, it } from "vitest";
import { PENDING_OPEN_COOKIE, parsePendingOpenId } from "./pending-open-cookie";

describe("cookie de ruta antigua", () => {
  it("lee el id pedido entre las cookies", () => {
    expect(parsePendingOpenId(`XSRF-TOKEN=abc; ${PENDING_OPEN_COOKIE}=42; laravel_session=xyz`)).toBe(42);
  });

  it("descarta cookies ausentes o inválidas", () => {
    expect(parsePendingOpenId("XSRF-TOKEN=abc")).toBeNull();
    expect(parsePendingOpenId(`${PENDING_OPEN_COOKIE}=ajena`)).toBeNull();
    expect(parsePendingOpenId(`${PENDING_OPEN_COOKIE}=0`)).toBeNull();
  });
});

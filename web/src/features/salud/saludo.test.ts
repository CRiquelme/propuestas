import { describe, expect, it } from "vitest";
import { saludo } from "./saludo";

describe("saludo", () => {
  it("saluda por nombre", () => {
    expect(saludo("Carlos")).toBe("Hola, Carlos");
  });
});

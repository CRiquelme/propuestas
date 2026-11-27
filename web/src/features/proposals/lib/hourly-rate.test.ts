import { describe, expect, it } from "vitest";
import { INVALID_HOURLY_RATE_MESSAGE, isValidHourlyRate } from "./hourly-rate";

describe("isValidHourlyRate", () => {
  it.each(["1", "20", "20000", "05"])("acepta %s", (value) => {
    expect(isValidHourlyRate(value)).toBe(true);
  });

  it.each(["", "0", "-1", "1.5", "abc", " 1", "1 ", "1e3", "+1"])("rechaza %s", (value) => {
    expect(isValidHourlyRate(value)).toBe(false);
  });

  it("expone el mensaje único de validación", () => {
    expect(INVALID_HOURLY_RATE_MESSAGE).toBe(
      "El valor hora debe ser un entero positivo antes de guardar.",
    );
  });
});

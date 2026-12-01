import { describe, expect, it } from "vitest";
import { formatCurrency } from "@/shared/format/format";
import { INVALID_HOURLY_RATE_MESSAGE, isValidHourlyRate } from "./hourly-rate";

describe("isValidHourlyRate", () => {
  it.each(["1", "20", "20000", "05", "20.000", "$20.000", formatCurrency(15000)])(
    "acepta %s",
    (value) => {
      expect(isValidHourlyRate(value)).toBe(true);
    },
  );

  it.each(["", "0", "abc", "  ", "$", "0.000"])("rechaza %s", (value) => {
    expect(isValidHourlyRate(value)).toBe(false);
  });

  it("expone el mensaje único de validación", () => {
    expect(INVALID_HOURLY_RATE_MESSAGE).toBe(
      "El valor hora debe ser un entero positivo antes de guardar.",
    );
  });
});

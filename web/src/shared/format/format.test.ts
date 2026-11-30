import { expect, it } from "vitest";
import { formatCurrency } from "./format";

it("formats Chilean pesos without decimals and with thousands separators", () => {
  expect(formatCurrency(1234567)).toContain("1.234.567");
  expect(formatCurrency(1234567)).not.toMatch(/[,\.]\d{2}$/);
});

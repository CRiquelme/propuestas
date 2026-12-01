import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { formatCurrency, parseClpInteger } from "./format";

it("formats Chilean pesos without decimals and with thousands separators", () => {
  expect(formatCurrency(1234567)).toContain("1.234.567");
  expect(formatCurrency(1234567)).not.toMatch(/[,\.]\d{2}$/);
});

describe("parseClpInteger", () => {
  it("acepta dígitos crudos, miles con punto y salida de formatCurrency", () => {
    expect(parseClpInteger("20000")).toBe(20000);
    expect(parseClpInteger("20.000")).toBe(20000);
    expect(parseClpInteger("$20.000")).toBe(20000);
    expect(parseClpInteger(formatCurrency(20000))).toBe(20000);
    expect(parseClpInteger("20.000")).not.toBe(20);
  });

  it("trata vacío y sin dígitos como nulo sin NaN", () => {
    expect(parseClpInteger("")).toBeNull();
    expect(parseClpInteger("$")).toBeNull();
    expect(parseClpInteger("abc")).toBeNull();
    expect(parseClpInteger("   ")).toBeNull();
  });

  it("property: parse(format(n)) === n para enteros positivos", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1_000_000_000 }), (amount) => {
        expect(parseClpInteger(formatCurrency(amount))).toBe(amount);
        expect(parseClpInteger(String(amount))).toBe(amount);
      }),
      { seed: 35_001, numRuns: 80 },
    );
  });
});

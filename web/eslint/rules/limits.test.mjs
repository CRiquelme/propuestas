import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { limits } from "./limits.mjs";

const linter = new Linter();
const config = [{ files: ["**/*.ts"], rules: limits }];
const filename = "src/features/proposals/lib/save-controller.ts";

function ruleIds(code) {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("límites de tamaño y complejidad", () => {
  it("falla con más de 120 líneas útiles", () => {
    const code = Array.from({ length: 121 }, (_, index) => `export const v${index} = ${index};`);
    expect(ruleIds(code.join("\n"))).toContain("max-lines");
  });

  it("falla con funciones de más de 50 líneas", () => {
    const body = Array.from({ length: 51 }, (_, index) => `  const v${index} = ${index};`);
    const code = ["export function large() {", ...body, "}"].join("\n");
    expect(ruleIds(code)).toContain("max-lines-per-function");
  });

  it("falla con complejidad mayor a 10", () => {
    const branches = Array.from(
      { length: 11 },
      (_, index) => `  if (value === ${index}) return ${index};`,
    );
    const code = ["export function branching(value) {", ...branches, "  return -1;", "}"].join(
      "\n",
    );
    expect(ruleIds(code)).toContain("complexity");
  });

  it("acepta código dentro de los umbrales", () => {
    expect(ruleIds("export function add(a, b) { return a + b; }")).toEqual([]);
  });
});

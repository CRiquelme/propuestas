import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { multiCompLocal } from "./no-multi-comp.mjs";

const parserOptions = { ecmaFeatures: { jsx: true }, ecmaVersion: "latest", sourceType: "module" };
const linter = new Linter();
const config = [
  {
    files: ["**/*.tsx"],
    languageOptions: { parser: tseslint.parser, parserOptions },
    plugins: { multiCompLocal },
    rules: { "multiCompLocal/no-multi-comp": "error" },
  },
];

function ids(code, filename = "src/features/x/components/widget.tsx") {
  return linter.verify(code, config, filename).map((m) => m.ruleId);
}

describe("no-multi-comp", () => {
  it("marca dos componentes exportados en el mismo archivo", () => {
    const code = `export function A() { return <div />; }
export function B() { return <span />; }`;
    expect(ids(code)).toEqual(["multiCompLocal/no-multi-comp"]);
  });

  it("acepta un solo componente exportado", () => {
    const code = "export function A() { return <div />; }";
    expect(ids(code)).toEqual([]);
  });

  it("acepta helpers no exportados junto a un componente", () => {
    const code = `function helper() { return <div />; }
export function B() { return <span />; }`;
    expect(ids(code)).toEqual([]);
  });

  it("ignora archivos fuera de src por config base del loader, pero la regla se aplica en src", () => {
    const code = `export function A() { return <div />; }
export function B() { return <span />; }`;
    expect(ids(code, "src/components/widget.tsx")).toEqual(["multiCompLocal/no-multi-comp"]);
  });
});

import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noTypesOutsideCentralRule } from "./no-types-outside-central.mjs";

const linter = new Linter();
const config = [
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser },
    plugins: { typesCentral: { rules: { "no-types-outside-central": noTypesOutsideCentralRule } } },
    rules: { "typesCentral/no-types-outside-central": "error" },
  },
];

function ruleIds(code, filename) {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("types solo en el archivo central", () => {
  it("falla con type alias fuera de src/types/index.ts", () => {
    const code = "export type Foo = { x: number };";
    expect(ruleIds(code, "src/features/proposals/lib/x.ts")).toContain(
      "typesCentral/no-types-outside-central",
    );
  });

  it("falla con interface fuera del central", () => {
    const code = "export interface Foo { x: number }";
    expect(ruleIds(code, "src/components/x.tsx")).toContain(
      "typesCentral/no-types-outside-central",
    );
  });

  it("acepta el archivo central", () => {
    const code = "export type Foo = { x: number };";
    expect(ruleIds(code, "src/types/index.ts")).toEqual([]);
  });

  it("acepta tests", () => {
    const code = "type Foo = { x: number };";
    expect(ruleIds(code, "src/components/x.test.ts")).toEqual([]);
  });

  it("acepta props inline sin declaraciones", () => {
    const code = "export function W({ title }: { title: string }) { return title; }";
    expect(ruleIds(code, "src/components/x.tsx")).toEqual([]);
  });
});

import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noTypesSyntax } from "./no-types-in-tsx.mjs";

const linter = new Linter();
const config = [
  {
    files: ["**/*.tsx"],
    languageOptions: { parser },
    rules: { "no-restricted-syntax": ["error", ...noTypesSyntax] },
  },
];
const filename = "src/features/proposals/components/editor/save-status.tsx";

function ruleIds(code) {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("tipos fuera de los componentes", () => {
  it("falla si reaparece un type alias en un tsx", () => {
    const code = "type Props = { title: string }; export function W() { return <p />; }";
    expect(ruleIds(code)).toContain("no-restricted-syntax");
  });

  it("falla si reaparece una interface en un tsx", () => {
    const code = "interface Props { title: string } export function W() { return <p />; }";
    expect(ruleIds(code)).toContain("no-restricted-syntax");
  });

  it("acepta props anotadas inline sin declaraciones de tipo", () => {
    const code = "export function W({ title }: { title: string }) { return <p>{title}</p>; }";
    expect(ruleIds(code)).toEqual([]);
  });
});

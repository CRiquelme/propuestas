import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import {
  NO_NEGATED_JSX_SIBLING_MESSAGE,
  noNegatedJsxSiblingLocal,
} from "./no-negated-jsx-sibling.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { noNegatedJsxSiblingLocal },
    rules: { "noNegatedJsxSiblingLocal/no-negated-jsx-sibling": "error" },
  },
];

function lint(code, filename = "src/features/proposals/components/widget.tsx") {
  return linter.verify(code, config, filename);
}

function ids(code) {
  return lint(code).map((message) => message.ruleId);
}

function messages(code) {
  return lint(code).map((message) => message.message);
}

describe("no-negated-jsx-sibling", () => {
  it("marca {cond && <A />}{!cond && <B />}", () => {
    const code =
      "export function W({ cond }) { return <div>{cond && <A />}{!cond && <B />}</div>; }";
    expect(ids(code)).toContain("noNegatedJsxSiblingLocal/no-negated-jsx-sibling");
    expect(messages(code)).toContain(NO_NEGATED_JSX_SIBLING_MESSAGE);
  });

  it("marca el par al revés (!cond primero)", () => {
    expect(
      ids("export function W({ cond }) { return <div>{!cond && <A />}{cond && <B />}</div>; }"),
    ).toContain("noNegatedJsxSiblingLocal/no-negated-jsx-sibling");
  });

  it("deja pasar el ternario exclusivo", () => {
    expect(
      lint("export function W({ cond }) { return <div>{cond ? <A /> : <B />}</div>; }"),
    ).toEqual([]);
  });

  it("deja pasar un solo {cond && <A />}", () => {
    expect(lint("export function W({ cond }) { return <div>{cond && <A />}</div>; }")).toEqual([]);
  });

  it("deja pasar dos && con condiciones distintas", () => {
    expect(
      lint("export function W({ a, b }) { return <div>{a && <A />}{b && <B />}</div>; }"),
    ).toEqual([]);
  });

  it("deja pasar pares que no son siblings del mismo padre", () => {
    expect(
      lint(
        "export function W({ cond }) { return <div><section>{cond && <A />}</section><section>{!cond && <B />}</section></div>; }",
      ),
    ).toEqual([]);
  });
});

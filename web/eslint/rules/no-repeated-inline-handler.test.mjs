import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noRepeatedInlineHandlerLocal } from "./no-repeated-inline-handler.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/features/**/*.{ts,tsx}"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { noRepeatedInlineHandlerLocal },
    rules: { "noRepeatedInlineHandlerLocal/no-repeated-inline-handler": "error" },
  },
];

function ids(code, filename = "src/features/example.tsx") {
  return linter
    .verify(code, config, filename)
    .filter((message) => message.ruleId)
    .map((message) => message.ruleId);
}

describe("no-repeated-inline-handler", () => {
  it("marks same handler structure with different literal arguments", () => {
    const code =
      'export function Fields({ fn }) { return <><input onChange={(event) => fn("email", event.currentTarget.value)} /><input onChange={(change) => fn("phone", change.currentTarget.value)} /></>; }';
    expect(ids(code)).toEqual(["noRepeatedInlineHandlerLocal/no-repeated-inline-handler"]);
  });

  it("allows distinct handlers and extracted references", () => {
    const code =
      'export function Fields({ fn, save, handler }) { return <><input onChange={handler} /><input onChange={(event) => fn("email", event.currentTarget.value)} /><button onClick={() => save("email")} /></>; } export function Other({ fn }) { return <input onChange={(event) => fn("email", event.currentTarget.value)} />; }';
    expect(ids(code)).toEqual([]);
  });

  it("detects equivalent callbacks with different event parameter names", () => {
    const code =
      'export function Fields({ update }) { return <><Select onValueChange={(value) => update("first", value)} /><Select onValueChange={(next) => update("second", next)} /></>; }';
    expect(ids(code)).toEqual(["noRepeatedInlineHandlerLocal/no-repeated-inline-handler"]);
  });
});

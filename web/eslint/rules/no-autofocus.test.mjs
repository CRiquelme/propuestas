import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noAutofocusLocal } from "./no-autofocus.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { noAutofocusLocal },
    rules: { "noAutofocusLocal/no-autofocus": "error" },
  },
];

function ids(code, filename = "src/features/proposals/components/editor/widget.tsx") {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("no-autofocus", () => {
  it("marca autoFocus en un input", () => {
    expect(ids("<Input autoFocus />")).toContain("noAutofocusLocal/no-autofocus");
  });

  it("marca autoFocus={true}", () => {
    expect(ids("<Input autoFocus={true} />")).toContain("noAutofocusLocal/no-autofocus");
  });

  it("deja pasar un input sin autoFocus", () => {
    expect(ids('<Input id="email" type="email" />')).toEqual([]);
  });
});

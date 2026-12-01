import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { emailSpellcheckLocal } from "./email-spellcheck.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { emailSpellcheckLocal },
    rules: { "emailSpellcheckLocal/email-spellcheck": "error" },
  },
];

function ids(code, filename = "src/features/auth/components/auth-form.tsx") {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("email-spellcheck", () => {
  it("marca input email sin spellCheck", () => {
    expect(ids('<Input type="email" />')).toContain("emailSpellcheckLocal/email-spellcheck");
  });

  it("marca input email con spellCheck true", () => {
    expect(ids('<Input type="email" spellCheck={true} />')).toContain(
      "emailSpellcheckLocal/email-spellcheck",
    );
  });

  it("deja pasar input email con spellCheck false", () => {
    expect(ids('<Input type="email" spellCheck={false} />')).toEqual([]);
  });

  it("ignora inputs que no son email", () => {
    expect(ids('<Input type="text" />')).toEqual([]);
  });
});

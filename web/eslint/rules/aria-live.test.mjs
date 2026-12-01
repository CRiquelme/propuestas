import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { ariaLiveLocal } from "./aria-live.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { ariaLiveLocal },
    rules: { "ariaLiveLocal/aria-live": "error" },
  },
];

function ids(code, filename = "src/features/proposals/components/editor/widget.tsx") {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("aria-live", () => {
  it("marca role=status sin aria-live", () => {
    expect(ids('<div role="status">cargando</div>')).toContain("ariaLiveLocal/aria-live");
  });

  it("marca role=alert sin aria-live", () => {
    expect(ids('<div role="alert">error</div>')).toContain("ariaLiveLocal/aria-live");
  });

  it("deja pasar role=status con aria-live", () => {
    expect(ids('<div role="status" aria-live="polite">cargando</div>')).toEqual([]);
  });

  it("deja pasar role=alert con aria-live", () => {
    expect(ids('<div role="alert" aria-live="assertive">error</div>')).toEqual([]);
  });

  it("ignora otros roles", () => {
    expect(ids('<div role="button">x</div>')).toEqual([]);
  });
});

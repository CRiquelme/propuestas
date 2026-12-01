import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { overscrollContainLocal } from "./overscroll-contain.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { overscrollContainLocal },
    rules: { "overscrollContainLocal/overscroll-contain": "error" },
  },
];

function ids(code, filename = "src/features/proposals/components/editor/widget.tsx") {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("overscroll-contain", () => {
  it("marca ScrollArea sin overscroll-contain", () => {
    expect(ids('<ScrollArea className="min-h-0 flex-1" />')).toContain(
      "overscrollContainLocal/overscroll-contain",
    );
  });

  it("marca SheetContent sin overscroll-contain", () => {
    expect(ids('<SheetContent className="overflow-auto" />')).toContain(
      "overscrollContainLocal/overscroll-contain",
    );
  });

  it("deja pasar con overscroll-contain", () => {
    expect(ids('<ScrollArea className="min-h-0 flex-1 overscroll-contain" />')).toEqual([]);
  });

  it("ignora ui", () => {
    expect(
      ids('<ScrollArea className="min-h-0" />', "src/components/ui/sidebar.tsx").filter(Boolean),
    ).toEqual([]);
  });
});

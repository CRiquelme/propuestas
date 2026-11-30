import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { cardLocal } from "./no-card.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/features/**/*.{ts,tsx}"],
    languageOptions: { parser },
    plugins: { cardLocal },
    rules: { "cardLocal/no-card": "error" },
  },
];

function ids(code, filename = "src/features/proposals/components/editor/widget.tsx") {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

function cardImport() {
  return 'import { Card } from "@/components/ui/card";';
}

describe("no-card", () => {
  it("falla si reaparece Card en un componente de features", () => {
    expect(ids(cardImport())).toEqual(["cardLocal/no-card"]);
  });

  it("falla también con un import relativo", () => {
    const code = 'import { CardContent } from "../../../components/ui/card";';
    expect(ids(code)).toContain("cardLocal/no-card");
  });

  it("acepta un componente de features sin Card", () => {
    expect(ids("export function Widget() { return <div />; }")).toEqual([]);
  });

  it("no aplica fuera de features", () => {
    expect(ids(cardImport(), "src/components/ui/widget.tsx")).not.toContain("cardLocal/no-card");
  });
});

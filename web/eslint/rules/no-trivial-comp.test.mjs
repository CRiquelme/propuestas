import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noTrivialCompLocal } from "./no-trivial-comp.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/features/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { noTrivialCompLocal },
    rules: { "noTrivialCompLocal/no-trivial-comp": "error" },
  },
];

function ids(
  code,
  filename = "src/features/proposals/components/sidebar/proposal-sidebar-title.tsx",
) {
  return linter
    .verify(code, config, filename)
    .filter((message) => message.ruleId)
    .map((message) => message.ruleId);
}

describe("no-trivial-comp", () => {
  it("marca el olor de ProposalSidebarTitle", () => {
    const code = `import { Text } from "@/components/text";
import { commonCopy } from "@/shared/copy/copy";
export function ProposalSidebarTitle() {
  return <Text as="p" variant="section">{commonCopy.appName}</Text>;
}`;
    expect(ids(code)).toEqual(["noTrivialCompLocal/no-trivial-comp"]);
  });

  it("acepta un componente con varios nodos", () => {
    expect(ids("export function Skeleton() { return <main><span /><span /></main>; }")).toEqual([]);
  });

  it("acepta props dinámicas y lógica", () => {
    expect(
      ids("export function Widget() { return <Button onClick={save} aria-label={label} />; }"),
    ).toEqual([]);
    expect(
      ids(
        "export function Widget({ value }) { const x = useThing(); return value ? <Text>{x}</Text> : null; }",
      ),
    ).toEqual([]);
  });

  it("no aplica en rutas de app ni en componentes ui", () => {
    const code = "export function Widget() { return <Text>fijo</Text>; }";
    expect(ids(code, "src/app/page.tsx")).toEqual([]);
    expect(ids(code, "src/components/ui/widget.tsx")).toEqual([]);
  });
});

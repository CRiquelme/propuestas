import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import {
  NO_BLOCK_JSX_HANDLERS_MESSAGE,
  noBlockJsxHandlersLocal,
} from "./no-block-jsx-handlers.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { noBlockJsxHandlersLocal },
    rules: { "noBlockJsxHandlersLocal/no-block-jsx-handlers": "error" },
  },
];

function lint(code, filename = "src/features/proposals/components/widget.tsx") {
  return linter.verify(code, config, filename);
}

function ids(code, filename) {
  return lint(code, filename).map((message) => message.ruleId);
}

function messages(code, filename) {
  return lint(code, filename).map((message) => message.message);
}

describe("no-block-jsx-handlers", () => {
  it("marca bloque de una sola sentencia en on*", () => {
    expect(
      ids("export function W({ onSave }) { return <p onClick={() => { onSave(); }} />; }"),
    ).toContain("noBlockJsxHandlersLocal/no-block-jsx-handlers");
    expect(
      messages("export function W({ onSave }) { return <p onClick={() => { onSave(); }} />; }"),
    ).toContain(NO_BLOCK_JSX_HANDLERS_MESSAGE);
  });

  it("marca bloque con varias sentencias en on*", () => {
    expect(ids("export function W() { return <p onClick={() => { a(); b(); }} />; }")).toContain(
      "noBlockJsxHandlersLocal/no-block-jsx-handlers",
    );
  });

  it("deja pasar expresión de una línea sin bloque", () => {
    expect(
      lint("export function W({ onSave }) { return <p onClick={() => onSave()} />; }"),
    ).toEqual([]);
    expect(
      lint(
        "export function W({ onChange }) { return <Input onChange={(event) => onChange(event.currentTarget.value)} />; }",
      ),
    ).toEqual([]);
  });

  it("deja pasar referencia a handler nombrado", () => {
    expect(
      lint("export function W({ onFinishEdit }) { return <p onClick={onFinishEdit} />; }"),
    ).toEqual([]);
  });

  it("no marca props que no sean on*", () => {
    expect(
      lint("export function W() { return <List renderItem={(item) => { return item; }} />; }"),
    ).toEqual([]);
  });
});

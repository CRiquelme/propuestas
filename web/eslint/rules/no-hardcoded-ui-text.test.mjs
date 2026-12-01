import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { noHardcodedUiTextLocal } from "./no-hardcoded-ui-text.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/features/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { noHardcodedUiTextLocal },
    rules: { "noHardcodedUiTextLocal/no-hardcoded-ui-text": "error" },
  },
];

function ids(code, filename = "src/features/proposals/components/editor/widget.tsx") {
  return linter
    .verify(code, config, filename)
    .filter((message) => message.ruleId)
    .map((message) => message.ruleId);
}

const srcRoot = fileURLToPath(new URL("../../src/", import.meta.url));

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

describe("no-hardcoded-ui-text", () => {
  it("marca JSXText con letras", () => {
    expect(ids("<Text>Añadir ítem</Text>")).toContain(
      "noHardcodedUiTextLocal/no-hardcoded-ui-text",
    );
  });

  it("marca placeholder, aria-label y title literales", () => {
    expect(ids('<Input placeholder="Correo" />')).toContain(
      "noHardcodedUiTextLocal/no-hardcoded-ui-text",
    );
    expect(ids('<Button aria-label="Cerrar" />')).toContain(
      "noHardcodedUiTextLocal/no-hardcoded-ui-text",
    );
    expect(ids('<span title="Detalle" />')).toContain(
      "noHardcodedUiTextLocal/no-hardcoded-ui-text",
    );
  });

  it("deja pasar puntuación, números y valores desde messages", () => {
    expect(ids("<span>·</span>")).toEqual([]);
    expect(ids("<span>3</span>")).toEqual([]);
    expect(ids("<Text>{messages.proposals.items.add}</Text>")).toEqual([]);
    expect(ids("<Input placeholder={messages.common.email} />")).toEqual([]);
  });

  it("no aplica fuera de features", () => {
    expect(ids("<Text>Hola</Text>", "src/components/widget.tsx")).toEqual([]);
    expect(ids("<Text>Hola</Text>", "src/app/page.tsx")).toEqual([]);
  });

  it("asegura que no existan archivos *copy*.ts fuera de web/src/i18n/", () => {
    const offenders = listFiles(srcRoot)
      .map((path) => path.replace(/\\/g, "/"))
      .filter((path) => /copy/i.test(path.split("/").pop() ?? ""))
      .filter((path) => path.endsWith(".ts") || path.endsWith(".tsx"))
      .filter((path) => !path.includes("/i18n/"));
    expect(offenders).toEqual([]);
  });
});

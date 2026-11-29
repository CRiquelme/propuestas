import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { zodApi } from "./zod-api.mjs";

const config = [
  {
    files: ["**/*.ts"],
    languageOptions: { parser },
    plugins: { zodApi },
    rules: { "zodApi/no-unvalidated-api-cast": "error" },
  },
];

const linter = new Linter();

function ruleIds(code, filename) {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

describe("borde API validado con Zod", () => {
  it("marca los casts de respuestas sin safeParse", () => {
    expect(
      ruleIds(
        "export async function load() { return (await response.json()) as Data; }",
        "src/features/proposals/api/index.ts",
      ),
    ).toEqual(["zodApi/no-unvalidated-api-cast"]);
    expect(
      ruleIds(
        "export function cast(value: unknown) { return <Data>value; }",
        "src/lib/api-request.ts",
      ),
    ).toEqual(["zodApi/no-unvalidated-api-cast"]);
  });

  it("acepta safeParse, as const y archivos fuera del borde", () => {
    expect(
      ruleIds(
        "const parsed = schema.safeParse(payload); if (parsed.success) return parsed.data;",
        "src/features/proposals/api/index.ts",
      ),
    ).toEqual([]);
    expect(
      ruleIds("const keys = [1] as const;", "src/features/proposals/api/query-keys.ts"),
    ).toEqual([]);
    expect(
      ruleIds("const value = payload as Data;", "src/features/proposals/lib/items.ts"),
    ).toEqual([]);
  });

  it("acepta un cast que proviene de safeParse", () => {
    expect(
      ruleIds(
        "export function read() { return schema.safeParse(payload).data as Data; }",
        "src/features/auth/api/index.ts",
      ),
    ).toEqual([]);
  });

  it("funciona cuando ESLint entrega la ruta absoluta", () => {
    const absolute = `${process.cwd().replace(/\\/g, "/")}/src/features/auth/api/index.ts`;
    expect(ruleIds("const value = payload as Data;", absolute)).toEqual([
      "zodApi/no-unvalidated-api-cast",
    ]);
  });
});

import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { structureRule } from "./structure.mjs";

const linter = new Linter();
const config = [
  {
    files: ["**/*.ts"],
    plugins: { structureLocal: { rules: { structure: structureRule } } },
    rules: { "structureLocal/structure": "error" },
  },
];

function ids(code, filename) {
  return linter.verify(code, config, filename).map((message) => message.ruleId);
}

const hook = "src/features/proposals/hooks/use-ejemplo.ts";

describe("estructura por área y boundaries", () => {
  it("prohíbe imports profundos cruzados entre features", () => {
    expect(ids('import { x } from "@/features/auth/hooks/use-auth-form";', hook)).toContain(
      "structureLocal/structure",
    );
  });

  it("permite la frontera pública api de otra feature", () => {
    expect(ids('import { x } from "@/features/auth/api";', hook)).toEqual([]);
  });

  it("prohíbe la api cruzada profunda", () => {
    expect(ids('import { x } from "@/features/auth/api/index";', hook)).toContain(
      "structureLocal/structure",
    );
  });

  it("prohíbe que lib/ crezca plano dentro de una feature", () => {
    expect(ids("export const x = 1;", "src/features/proposals/lib/nuevo.ts")).toContain(
      "structureLocal/structure",
    );
  });

  it("acepta lib/ por subárea y los heredados de 017a", () => {
    expect(ids("export const x = 1;", "src/features/proposals/lib/save/nuevo.ts")).toEqual([]);
    expect(ids("export const x = 1;", "src/features/proposals/lib/save-controller.ts")).toEqual([]);
  });

  it("prohíbe código compartido plano fuera de shared/<área>", () => {
    expect(ids("export const x = 1;", "src/lib/nuevo.ts")).toContain("structureLocal/structure");
    expect(ids('import { x } from "@/lib/nuevo";', hook)).toContain("structureLocal/structure");
    expect(ids("export const x = 1;", "src/hooks/use-nuevo.ts")).toContain(
      "structureLocal/structure",
    );
  });

  it("permite importar mensajes desde @/i18n/es", () => {
    expect(ids('import { messages } from "@/i18n/es";', hook)).toEqual([]);
  });

  it("acepta el heredado api-request y los módulos de shared", () => {
    expect(ids("export const x = 1;", "src/lib/api-request.ts")).toEqual([]);
    expect(ids('import { x } from "@/shared/format/format";', hook)).toEqual([]);
    expect(ids('import { x } from "@/shared/http/origins";', hook)).toEqual([]);
  });

  it("prohíbe áreas inventadas dentro de features y shared", () => {
    expect(ids("export const x = 1;", "src/features/proposals/otro/x.ts")).toContain(
      "structureLocal/structure",
    );
    expect(ids('import { x } from "@/shared/otro/x";', hook)).toContain("structureLocal/structure");
  });

  it("centraliza types en @/types y prohíbe types.ts de feature", () => {
    expect(ids('import { X } from "@/types";', hook)).toEqual([]);
    expect(ids('import { X } from "@/features/proposals/types";', hook)).toContain(
      "structureLocal/structure",
    );
    expect(ids("export const X = 1;", "src/features/proposals/types.ts")).toContain(
      "structureLocal/structure",
    );
    expect(ids("export const X = 1;", "src/features/proposals/lib/types.ts")).toContain(
      "structureLocal/structure",
    );
  });
});

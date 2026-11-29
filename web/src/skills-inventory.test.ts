import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "..");

describe("inventario de skills", () => {
  it("acepta las skills reales y la skill anti-slop", () => {
    const salida = execFileSync(process.execPath, ["scripts/check-skills.mjs"], {
      cwd: root,
      encoding: "utf8",
    });
    expect(salida).toContain("anti-slop");
  });
});

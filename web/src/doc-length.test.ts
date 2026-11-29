import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const script = join(root, "scripts", "check-doc-length.mjs");

function run(base: string) {
  const result = spawnSync(process.execPath, [script, "--root", base], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe("límite de documentos cortos", () => {
  it("acepta los índices del repo", () => {
    const result = run(root);
    expect(result.status).toBe(0);
  });

  it("falla si AGENTS.md excede 40 líneas", () => {
    const base = mkdtempSync(join(tmpdir(), "doc-length-"));
    try {
      mkdirSync(join(base, "web"));
      writeFileSync(join(base, "AGENTS.md"), "x\n".repeat(41));
      writeFileSync(join(base, "web", "AGENTS.md"), "web\n");
      const result = run(base);
      expect(result.status).toBe(1);
      expect(result.output).toContain("AGENTS.md: 41/40");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("falla si web/AGENTS.md excede su tope", () => {
    const base = mkdtempSync(join(tmpdir(), "doc-length-web-"));
    try {
      mkdirSync(join(base, "web"));
      writeFileSync(join(base, "AGENTS.md"), "raíz\n");
      writeFileSync(join(base, "web", "AGENTS.md"), "web\n".repeat(21));
      const result = run(base);
      expect(result.status).toBe(1);
      expect(result.output).toContain("web/AGENTS.md: 21/20");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});

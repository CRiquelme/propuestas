import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const script = join(root, "scripts", "check-feature-map.mjs");

function run(base: string) {
  const result = spawnSync(process.execPath, [script, "--root", base], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe("mapa de funcionalidades", () => {
  it("acepta el mapa del repo", () => {
    const result = run(root);
    expect(result.status).toBe(0);
    expect(result.output).toContain("OK");
  });

  it("falla si falta un archivo citado", () => {
    const base = mkdtempSync(join(tmpdir(), "feature-map-"));
    try {
      mkdirSync(join(base, "docs"), { recursive: true });
      mkdirSync(join(base, "web", "src", "app", "login"), { recursive: true });
      writeFileSync(join(base, "web", "src", "app", "login", "page.tsx"), "export {};\n");
      writeFileSync(
        join(base, "docs", "feature-map.md"),
        "- Ruta app: `/login`\n- Front: `web/src/no-existe.ts`\n",
      );
      const result = run(base);
      expect(result.status).toBe(1);
      expect(result.output).toContain("web/src/no-existe.ts");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("falla si falta la pagina de una ruta de app", () => {
    const base = mkdtempSync(join(tmpdir(), "feature-map-route-"));
    try {
      mkdirSync(join(base, "docs"), { recursive: true });
      writeFileSync(
        join(base, "docs", "feature-map.md"),
        "- Ruta app: `/login`\n- Front: `web/src/app/login/page.tsx`\n",
      );
      const result = run(base);
      expect(result.status).toBe(1);
      expect(result.output).toContain("/login");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});

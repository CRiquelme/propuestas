import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { origin, portOf } from "./origins";

const root = resolve(process.cwd(), "..");
const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
const scanned = tracked.filter((file) =>
  file === ".env.example" ||
  file === "AGENTS.md" ||
  file === "compose.yaml" ||
  file === "compose.e2e.yaml" ||
  file.startsWith("api/") ||
  file.startsWith("web/") ||
  file.startsWith("scripts/"),
);
const allowed = new Set([".env.example", "web/src/lib/origins.test.ts"]);
const forbidden = ["localhost:3000", "localhost:3100"];

describe("orígenes centralizados", () => {
  it("no deja orígenes locales hardcodeados fuera de los archivos permitidos", () => {
    const offenders = scanned
      .filter((file) => !allowed.has(file))
      .flatMap((file) => {
        const text = readFileSync(join(root, file), "utf8");
        return forbidden.filter((value) => text.includes(value)).map((value) => `${file}: ${value}`);
      });
    expect(offenders).toEqual([]);
  });

  it("expone los orígenes y puertos declarados en .env", () => {
    const example = readFileSync(join(root, ".env.example"), "utf8");
    for (const name of ["WEB_ORIGIN", "E2E_ORIGIN", "API_ORIGIN", "API_INTERNAL_ORIGIN"] as const) {
      expect(example).toContain(`${name}=`);
      expect(origin(name)).toMatch(/^https?:\/\//);
    }
    expect(portOf(origin("E2E_ORIGIN"))).toMatch(/^\d+$/);
  });
});

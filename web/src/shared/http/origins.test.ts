import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { origin, portOf } from "./origins";

const root = resolve(process.cwd(), "..");
const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

const allowed = new Map<string, string>([
  [".env.example", "única fuente de orígenes del repo"],
  ["web/src/shared/http/origins.test.ts", "el propio candado contiene los patrones prohibidos"],
]);
const forbidden = [
  "localhost:3000",
  "localhost:3100",
  "localhost:8000",
  "api:8000",
  "127.0.0.1:8000",
] as const;
const defaultesDeLaravel = /^api\/(config|tests)\//;

type Entrada = { path: string; text: string };

function origenesSuetos(entradas: Entrada[]): string[] {
  return entradas.flatMap(({ path, text }) => {
    if (allowed.has(path)) return [];
    return forbidden
      .filter((value) => !(value.startsWith("127.0.0.1:") && defaultesDeLaravel.test(path)))
      .filter((value) => text.includes(value))
      .map((value) => `${path}: ${value}`);
  });
}

describe("orígenes centralizados", () => {
  it("no deja orígenes locales hardcodeados fuera de los archivos permitidos", () => {
    const offenders = origenesSuetos(
      tracked.map((path) => ({ path, text: readFileSync(join(root, path), "utf8") })),
    );
    expect(offenders).toEqual([]);
  });

  it("exime los valores por defecto de Laravel con env() y marca cualquier otro origen suelto", () => {
    expect(
      origenesSuetos([{ path: "api/config/database.php", text: "env('DB_HOST', '127.0.0.1')" }]),
    ).toEqual([]);
    expect(
      origenesSuetos([{ path: "api/tests/Feature/AuthTest.php", text: "127.0.0.1:8000" }]),
    ).toEqual([]);
    expect(origenesSuetos([{ path: "api/config/sanctum.php", text: "localhost:8000" }])).toEqual([
      "api/config/sanctum.php: localhost:8000",
    ]);
    expect(origenesSuetos([{ path: "web/src/lib/api.ts", text: "api:8000" }])).toEqual([
      "web/src/lib/api.ts: api:8000",
    ]);
    expect(
      origenesSuetos([{ path: ".env.example", text: "API_ORIGIN=http://localhost:8000" }]),
    ).toEqual([]);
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

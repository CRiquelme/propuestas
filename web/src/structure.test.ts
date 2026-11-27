import { readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const srcDir = fileURLToPath(new URL(".", import.meta.url)).replace(/[/\\]$/, "");
const featuresDir = join(srcDir, "features");
const allowedDirs = new Set(["components", "hooks", "stores", "lib", "api"]);

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

const files = listFiles(featuresDir).map((path) =>
  path
    .slice(srcDir.length + 1)
    .split(sep)
    .join("/"),
);

function locationIssue(path: string): string | undefined {
  const parts = path.split("/");
  const feature = parts[1] ?? "<feature>";
  const rest = parts.slice(2);
  const top = rest[0];
  if (rest.length === 1 && top === "types.ts") return undefined;
  if (top !== undefined && allowedDirs.has(top)) return undefined;
  return `${path}: mueve el archivo a src/features/${feature}/components/, hooks/, stores/, lib/ o api/ (o a types.ts)`;
}

function componentIssue(path: string): string | undefined {
  if (!path.endsWith(".tsx") || path.endsWith(".test.tsx")) return undefined;
  const parts = path.split("/");
  if (parts[2] === "components") return undefined;
  const feature = parts[1] ?? "<feature>";
  return `${path}: mueve el *.tsx a src/features/${feature}/components/ (salvo tests)`;
}

describe("estructura de features", () => {
  it("solo permite componentes, hooks, stores, lib, api y types.ts", () => {
    const problems = files
      .map(locationIssue)
      .filter((issue): issue is string => issue !== undefined);
    expect(problems.join("\n")).toBe("");
  });

  it("solo permite *.tsx dentro de components, salvo tests", () => {
    const problems = files
      .map(componentIssue)
      .filter((issue): issue is string => issue !== undefined);
    expect(problems.join("\n")).toBe("");
  });
});

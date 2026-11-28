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

type Paths = readonly string[];

interface ComponentGroup {
  loose: string[];
  areas: Map<string, string[]>;
}

function componentGroups(paths: Paths): Map<string, ComponentGroup> {
  const groups = new Map<string, ComponentGroup>();
  for (const path of paths) {
    const parts = path.split("/");
    if (parts[2] !== "components" || parts.length < 4) continue;
    const root = `${parts[0] ?? ""}/${parts[1] ?? ""}/components`;
    const group = groups.get(root) ?? { loose: [], areas: new Map<string, string[]>() };
    if (parts.length === 4) {
      const name = parts[3] ?? "";
      if (name.endsWith(".tsx") && !name.endsWith(".test.tsx")) group.loose.push(path);
    } else if (parts.length === 5) {
      const area = parts[3] ?? "";
      const areaFiles = group.areas.get(area) ?? [];
      areaFiles.push(path);
      group.areas.set(area, areaFiles);
    }
    groups.set(root, group);
  }
  return groups;
}

function looseWithAreasIssues(paths: Paths): string[] {
  const issues: string[] = [];
  for (const [root, group] of componentGroups(paths)) {
    if (group.areas.size === 0) continue;
    for (const path of group.loose) {
      issues.push(`${path}: ${root} tiene subcarpetas; mueve el *.tsx suelto a un área`);
    }
  }
  return issues;
}

function flatComponentsLimitIssues(paths: Paths, max = 3): string[] {
  const issues: string[] = [];
  for (const [root, group] of componentGroups(paths)) {
    if (group.areas.size > 0 || group.loose.length <= max) continue;
    issues.push(
      `${root}: ${String(group.loose.length)} *.tsx sueltos (máx. ${String(max)}); agrupa en áreas`,
    );
  }
  return issues;
}

function areaFileLimitIssues(paths: Paths, max = 8): string[] {
  const issues: string[] = [];
  for (const [root, group] of componentGroups(paths)) {
    for (const [area, areaFiles] of group.areas) {
      const count = areaFiles.filter((path) => !/\.test\.(ts|tsx|mjs)$/.test(path)).length;
      if (count > max) {
        issues.push(
          `${root}/${area}: ${String(count)} archivos (máx. ${String(max)} sin contar tests)`,
        );
      }
    }
  }
  return issues;
}

function barrelIssues(paths: Paths): string[] {
  return paths
    .filter((path) => {
      const parts = path.split("/");
      const name = parts.at(-1) ?? "";
      return parts.includes("components") && /^index\.tsx?$/.test(name);
    })
    .map((path) => `${path}: no uses index.ts/index.tsx como barril dentro de components`);
}

describe("reglas de estructura de components", () => {
  const loose = (n: number) =>
    Array.from({ length: n }, (_, i) => `features/auth/components/widget-${String(i)}.tsx`);
  const areaFiles = (n: number) =>
    Array.from(
      { length: n },
      (_, i) => `features/proposals/components/workspace/file-${String(i)}.tsx`,
    );

  it("regla 1: con subcarpetas, ningún *.tsx suelto en la raíz", () => {
    expect(
      looseWithAreasIssues([
        "features/proposals/components/sidebar/sidebar.tsx",
        "features/proposals/components/widget.tsx",
      ]),
    ).not.toHaveLength(0);
    expect(
      looseWithAreasIssues([
        "features/proposals/components/sidebar/sidebar.tsx",
        "features/auth/components/auth-form.tsx",
      ]),
    ).toHaveLength(0);
  });

  it("regla 1 (real): proposals no tiene *.tsx sueltos junto a sus áreas", () => {
    expect(looseWithAreasIssues(files).join("\n")).toBe("");
  });

  it("regla 2: una components sin subcarpetas admite hasta 3 *.tsx sueltos", () => {
    expect(flatComponentsLimitIssues(loose(4))).not.toHaveLength(0);
    expect(flatComponentsLimitIssues(loose(3))).toHaveLength(0);
  });

  it("regla 2 (real): auth tiene 1 archivo suelto y ningún otro feature está plano", () => {
    expect(flatComponentsLimitIssues(files).join("\n")).toBe("");
  });

  it("regla 3: cada área admite hasta 8 archivos que no sean tests", () => {
    expect(areaFileLimitIssues(areaFiles(9))).not.toHaveLength(0);
    expect(
      areaFileLimitIssues([
        ...areaFiles(8),
        "features/proposals/components/workspace/file.test.tsx",
      ]),
    ).toHaveLength(0);
  });

  it("regla 3 (real): ningún área supera los 8 archivos", () => {
    expect(areaFileLimitIssues(files).join("\n")).toBe("");
  });

  it("regla 4: prohíbe index.ts/index.tsx dentro de components", () => {
    expect(barrelIssues(["features/auth/components/index.ts"])).not.toHaveLength(0);
    expect(
      barrelIssues(["features/auth/components/auth-form.tsx", "features/proposals/lib/index.ts"]),
    ).toHaveLength(0);
  });

  it("regla 4 (real): no hay barriles en components", () => {
    expect(barrelIssues(files).join("\n")).toBe("");
  });
});

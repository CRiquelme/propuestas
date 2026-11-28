import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, posix, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "..");
const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

type Entrada = { path: string; text: string };

const patronesInternos = [
  /[A-Z]:\\proyectos/,
  /wsl\.exe/,
  /Ubuntu-20\.04/,
  /\/home\/[a-z]+\/code/,
  /aviso-cto/,
  /bandeja/,
  /vig[ií]a-t3/,
  /T3 Code/,
  /Nitro/,
];

const lockfiles = new Set([
  "pnpm-lock.yaml",
  "web/pnpm-lock.yaml",
  "api/composer.lock",
  "skills-lock.json",
]);
const lock = JSON.parse(readFileSync(join(root, "skills-lock.json"), "utf8")) as {
  skills: Record<string, unknown>;
};
const skillsDeTerceros = new Set(Object.keys(lock.skills));

function esSkillDeTerceros(path: string): boolean {
  const skill = /^\.agents\/skills\/([^/]+)\//.exec(path)?.[1];
  return skill !== undefined && skillsDeTerceros.has(skill);
}

function exento(path: string): boolean {
  if (lockfiles.has(path) || path === "web/src/repo-hygiene.test.ts") return true;
  return esSkillDeTerceros(path);
}

function findInternalTerms(entradas: Entrada[]): string[] {
  return entradas.flatMap(({ path, text }) => {
    if (exento(path)) return [];
    const revisado =
      path === ".github/workflows/ci.yml"
        ? text.replace(/^\s*runs-on:\s*\[self-hosted, linux, x64, nitro\]\s*$/gm, "")
        : text;
    return revisado
      .split("\n")
      .flatMap((linea, indice) =>
        patronesInternos
          .filter((patron) => patron.test(linea))
          .map((patron) => `${path}:${String(indice + 1)}: ${patron.source}`),
      );
  });
}

function findForbiddenPaths(paths: string[]): string[] {
  return paths.filter(
    (path) =>
      path === "AGENTS.local.md" ||
      path.startsWith("docs/tareas/") ||
      path.startsWith("docs/local/"),
  );
}

function findBrokenLinks(entradas: Entrada[], existe: (path: string) => boolean): string[] {
  return entradas
    .filter(({ path }) => !esSkillDeTerceros(path))
    .flatMap(({ path, text }) =>
      [...text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].flatMap((match) => {
        const enlace = (match[1] ?? "").replace(/^<|>$/g, "");
        if (/^(https?:|mailto:|#)/.test(enlace)) return [];
        const relativo = enlace.split(/[#?]/)[0] ?? "";
        if (relativo === "") return [];
        const destino = posix.normalize(posix.join(posix.dirname(path), relativo));
        return existe(destino) ? [] : [`${path}: ${enlace}`];
      }),
    );
}

const documentados = new Set(["AGENTS.md", "docs/design-system.md"]);

function rutasCandidatas(valor: string): string[] {
  if (/^(web|api|docs|scripts|evidence)\//.test(valor)) return [valor];
  if (/^src\/(app|components|features|hooks|lib|providers)\//.test(valor)) return [`web/${valor}`];
  if (/^(components|features|hooks|lib|providers|app)\//.test(valor)) return [`web/src/${valor}`];
  if (/^(eslint|e2e)\//.test(valor)) return [`web/${valor}`];
  return [];
}

function findMissingDocumentedPaths(
  entradas: Entrada[],
  existe: (path: string) => boolean,
): string[] {
  return entradas
    .filter(({ path }) => documentados.has(path))
    .flatMap(({ path, text }) =>
      [...text.matchAll(/`([^`\n]+)`/g)].flatMap((match) => {
        const valor = (match[1] ?? "").trim();
        if (!valor.includes("/") || /[<>*]/.test(valor)) return [];
        if (/\.env(\.|$)|^\.env|\.(pem|key)$/.test(valor)) return [];
        if (!/\.[a-z0-9]+$/i.test(valor)) return [];
        const candidatas = rutasCandidatas(valor);
        return candidatas.length > 0 && !candidatas.some(existe) ? [`${path}: ${valor}`] : [];
      }),
    );
}

const entradasVersionadas = tracked.map((path) => ({
  path,
  text: readFileSync(join(root, path), "utf8"),
}));

const existeEnElRepo = (path: string) => existsSync(join(root, path));

describe("nada del entorno local en archivos versionados", () => {
  it("marca los patrones malos y deja pasar el texto genérico", () => {
    expect(
      findInternalTerms([{ path: "docs/x.md", text: "Trabaja con wsl.exe y en Nitro" }]),
    ).toHaveLength(2);
    expect(
      findInternalTerms([{ path: "docs/x.md", text: "Trabaja en el runner self-hosted" }]),
    ).toEqual([]);
  });

  it("exime solo lockfiles, este test, la etiqueta runs-on y skills de terceros", () => {
    expect(
      findInternalTerms([
        { path: "pnpm-lock.yaml", text: "Nitro" },
        { path: "web/src/repo-hygiene.test.ts", text: "Nitro" },
        { path: ".agents/skills/grill-me/SKILL.md", text: "Nitro" },
        {
          path: ".github/workflows/ci.yml",
          text: "runs-on: [self-hosted, linux, x64, nitro]",
        },
      ]),
    ).toEqual([]);
    expect(
      findInternalTerms([{ path: ".github/workflows/ci.yml", text: "# usa Nitro" }]),
    ).toHaveLength(1);
  });

  it("no encuentra términos internos en el índice real", () => {
    expect(findInternalTerms(entradasVersionadas)).toEqual([]);
  });
});

describe("notas locales fuera del índice", () => {
  it("marca notas locales y deja pasar archivos del repo", () => {
    expect(
      findForbiddenPaths([
        "AGENTS.md",
        "docs/design-system.md",
        "AGENTS.local.md",
        "docs/tareas/015a.md",
        "docs/local/reviews/x.md",
      ]),
    ).toEqual(["AGENTS.local.md", "docs/tareas/015a.md", "docs/local/reviews/x.md"]);
  });

  it("no encuentra notas locales en el índice real", () => {
    expect(findForbiddenPaths(tracked)).toEqual([]);
    expect(
      execFileSync("git", ["ls-files", "docs/tareas"], { cwd: root, encoding: "utf8" }).trim(),
    ).toBe("");
  });
});

describe("enlaces relativos de markdown", () => {
  const mdVersionados = entradasVersionadas.filter(({ path }) => path.endsWith(".md"));

  it("marca el enlace roto y deja pasar el bueno y los externos", () => {
    expect(
      findBrokenLinks(
        [
          {
            path: "docs/prd/x.md",
            text: "[bien](otro.md) [mal](no.md) [web](https://example.com)",
          },
        ],
        (path) => path === "docs/prd/otro.md",
      ),
    ).toEqual(["docs/prd/x.md: no.md"]);
  });

  it("exime los enlaces internos de skills de terceros listadas en skills-lock.json", () => {
    expect(
      findBrokenLinks(
        [
          {
            path: ".agents/skills/vercel-react-best-practices/AGENTS.md",
            text: "[roto](no.md)",
          },
          { path: ".agents/skills/local/SKILL.md", text: "[roto](no.md)" },
        ],
        () => false,
      ),
    ).toEqual([".agents/skills/local/SKILL.md: no.md"]);
  });

  it("no encuentra enlaces rotos en los .md versionados", () => {
    expect(findBrokenLinks(mdVersionados, existeEnElRepo)).toEqual([]);
  });
});

describe("rutas citadas en AGENTS.md y docs/design-system.md", () => {
  it("marca la ruta inexistente y deja pasar la real", () => {
    expect(
      findMissingDocumentedPaths(
        [
          {
            path: "AGENTS.md",
            text: "`web/src/structure.test.ts` y `web/src/no-existe.ts`",
          },
        ],
        (path) => path === "web/src/structure.test.ts",
      ),
    ).toEqual(["AGENTS.md: web/src/no-existe.ts"]);
  });

  it("no encuentra rutas citadas que falten", () => {
    const docs = entradasVersionadas.filter(({ path }) => documentados.has(path));
    expect(findMissingDocumentedPaths(docs, existeEnElRepo)).toEqual([]);
  });
});

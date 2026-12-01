import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const root =
  rootFlag >= 0
    ? resolve(args[rootFlag + 1] ?? ".")
    : resolve(dirname(fileURLToPath(import.meta.url)), "..");

const mapPath = join(root, "docs", "feature-map.md");

const appRouteFiles = new Map([
  ["/", "web/src/app/page.tsx"],
  ["/login", "web/src/app/login/page.tsx"],
  ["/register", "web/src/app/register/page.tsx"],
  ["/proposals", "web/src/app/proposals/page.tsx"],
  ["/prueba", "web/src/app/prueba/page.tsx"],
  ["/proposals/:id", "web/src/proxy.ts"],
]);

function extractBackticks(text) {
  return [...text.matchAll(/`([^`\n]+)`/g)].map((match) => (match[1] ?? "").trim());
}

function isRepoFilePath(value) {
  if (!value.includes("/") || /[<>*]/.test(value)) return false;
  if (/\.env(\.|$)|^\.env|\.(pem|key)$/.test(value)) return false;
  if (!/\.[a-z0-9]+$/i.test(value)) return false;
  return /^(web|api|docs|scripts|evidence|\.agents)\//.test(value);
}

function extractAppRoutes(text) {
  const routes = new Set();
  for (const value of extractBackticks(text)) {
    if (value === "/") {
      routes.add("/");
      continue;
    }
    if (value === "/proposals/:id") {
      routes.add("/proposals/:id");
      continue;
    }
    if (/^\/[a-z][a-z0-9-]*$/.test(value)) routes.add(value);
  }
  return [...routes];
}

function missingFiles(text) {
  return [
    ...new Set(extractBackticks(text).filter(isRepoFilePath)),
  ].filter((path) => !existsSync(join(root, path)));
}

function missingAppRoutes(text) {
  return extractAppRoutes(text).flatMap((route) => {
    const file = appRouteFiles.get(route);
    if (!file) return [`ruta desconocida: ${route}`];
    return existsSync(join(root, file)) ? [] : [`${route} -> falta ${file}`];
  });
}

if (!existsSync(mapPath)) {
  console.error("docs/feature-map.md: falta");
  process.exitCode = 1;
} else {
  const text = readFileSync(mapPath, "utf8");
  const files = missingFiles(text);
  const routes = missingAppRoutes(text);
  if (files.length === 0 && routes.length === 0) {
    console.log("Mapa de funcionalidades: rutas de archivo y de app OK.");
  } else {
    if (files.length > 0) {
      console.error("Archivos citados que faltan:\n" + files.map((f) => `- ${f}`).join("\n"));
    }
    if (routes.length > 0) {
      console.error("Rutas de app rotas:\n" + routes.map((r) => `- ${r}`).join("\n"));
    }
    process.exitCode = 1;
  }
}

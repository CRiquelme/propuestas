import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const expected = /^pnpm@(.+)$/.exec(packageJson.packageManager ?? "")?.[1];
const userAgent = process.env.npm_config_user_agent ?? process.env.NPM_CONFIG_USER_AGENT ?? "";
const active = /(?:^|\s)pnpm\/([^\s]+)/.exec(userAgent)?.[1];

if (!expected) {
  console.error("package.json debe fijar packageManager con el formato pnpm@<versión>.");
  process.exitCode = 1;
} else if (!active) {
  console.error("No se pudo detectar la versión activa de pnpm. Ejecuta el check con corepack pnpm.");
  process.exitCode = 1;
} else if (active !== expected) {
  console.error(`Versión de pnpm incorrecta: packageManager requiere ${expected}, pero está activo ${active}. Ejecuta corepack pnpm check.`);
  process.exitCode = 1;
} else {
  console.log(`Versión de pnpm verificada: ${active}.`);
}

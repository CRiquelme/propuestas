import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const limits = [
  ["AGENTS.md", 40],
  ["web/AGENTS.md", 20],
];

const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const root =
  rootFlag >= 0
    ? resolve(args[rootFlag + 1] ?? ".")
    : resolve(dirname(fileURLToPath(import.meta.url)), "..");

const failures = limits.flatMap(([path, max]) => {
  const file = join(root, path);
  if (!existsSync(file)) return [`${path}: falta`];
  const text = readFileSync(file, "utf8").replace(/\n$/, "");
  const lines = text === "" ? 0 : text.split("\n").length;
  return lines > max ? [`${path}: ${lines}/${max} líneas (máximo ${max})`] : [];
});

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Índices dentro del límite de líneas.");
}

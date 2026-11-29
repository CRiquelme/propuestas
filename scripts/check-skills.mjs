import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const ubicaciones = [".agents/skills", ".opencode/skills", ".claude/skills"];

function skillsEn(carpeta) {
  try {
    return readdirSync(join(root, carpeta), { withFileTypes: true })
      .filter((entrada) => entrada.isDirectory())
      .map((entrada) => entrada.name);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

const porCarpeta = new Map(
  ubicaciones.map((carpeta) => [carpeta, skillsEn(carpeta)]),
);
const reales = new Set([...porCarpeta.values()].flat());
const lock = JSON.parse(readFileSync(join(root, "skills-lock.json"), "utf8"));
const esperadas = new Set(Object.keys(lock.skills));
const faltan = [...esperadas].filter((nombre) => !reales.has(nombre)).sort();
const sobran = [...reales].filter((nombre) => !esperadas.has(nombre)).sort();
const sinAntiSlop = !esperadas.has("anti-slop") || !reales.has("anti-slop");

if (faltan.length > 0 || sobran.length > 0 || sinAntiSlop) {
  if (faltan.length > 0)
    console.error("Faltan en el repo: " + faltan.join(", "));
  if (sobran.length > 0)
    console.error("No inventariadas: " + sobran.join(", "));
  if (sinAntiSlop)
    console.error("Falta anti-slop en el inventario o en .agents/skills");
  process.exitCode = 1;
} else {
  const activas = [...porCarpeta]
    .filter(([, nombres]) => nombres.length > 0)
    .map(([carpeta]) => carpeta);
  console.log(
    "Skills inventariadas: " +
      String(reales.size) +
      ". anti-slop presente. Ubicaciones: " +
      activas.join(", ") +
      ".",
  );
}

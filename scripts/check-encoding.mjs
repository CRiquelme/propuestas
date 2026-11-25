import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { TextDecoder } from "node:util";

const binaryExtensions = new Set([".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".woff", ".woff2", ".ttf", ".eot", ".pdf"]);
const requestedFiles = process.argv.slice(2);
const files = requestedFiles.length > 0
  ? requestedFiles.map((file) => resolve(file))
  : execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
let failures = 0;

function lineAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

function invalidUtf8Line(bytes) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let line = 1;
  for (let index = 0; index < bytes.length; index += 1) {
    try {
      decoder.decode(bytes.subarray(index, index + 1), { stream: true });
    } catch {
      return line;
    }
    if (bytes[index] === 0x0a) line += 1;
  }
  try {
    decoder.decode();
  } catch {
    return line;
  }
  return 1;
}

function fail(file, line, message) {
  console.error(`${file}:${line}: ${message}`);
  failures += 1;
}

for (const file of files) {
  const bytes = readFileSync(file);
  if (binaryExtensions.has(extname(file).toLowerCase()) || bytes.includes(0)) continue;
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    fail(file, invalidUtf8Line(bytes), "UTF-8 inválido");
    continue;
  }
  if (text.startsWith("\uFEFF")) fail(file, 1, "BOM UTF-8");
  for (const match of text.matchAll(/\r\n/g)) fail(file, lineAt(text, match.index), "CRLF; se requiere LF");
  for (const match of text.matchAll(/\r(?!\n)/g)) fail(file, lineAt(text, match.index), "CR suelto");
}

if (failures > 0) process.exitCode = 1;
else console.log(`Codificación UTF-8 y LF válida: ${files.length} archivos revisados.`);

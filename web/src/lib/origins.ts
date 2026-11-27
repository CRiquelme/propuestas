import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export type OriginName = "WEB_ORIGIN" | "E2E_ORIGIN" | "API_ORIGIN" | "API_INTERNAL_ORIGIN";

const root = resolve(process.cwd(), "..");
const envFiles = [join(root, ".env"), join(root, ".env.example")];
const values = new Map<string, string>();

for (const file of envFiles) {
  if (!existsSync(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const match = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    const name = match?.[1];
    const value = match?.[2];
    if (name && value !== undefined && !values.has(name))
      values.set(name, value.replace(/^["']|["']$/g, ""));
  }
}

export function origin(name: OriginName): string {
  const value = process.env[name] ?? values.get(name);
  if (value === undefined || value === "") throw new Error(`Falta ${name} en .env`);
  return value.replace(/\/+$/, "");
}

export function portOf(value: string): string {
  const url = new URL(value);
  return url.port || (url.protocol === "https:" ? "443" : "80");
}

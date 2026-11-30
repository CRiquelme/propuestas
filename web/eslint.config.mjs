import { readdirSync } from "node:fs";
import { defineConfig } from "eslint/config";

const rulesDir = new URL("./eslint/rules/", import.meta.url);
const ruleFiles = readdirSync(rulesDir)
  .filter((file) => file.endsWith(".mjs") && !file.endsWith(".test.mjs"))
  .sort();
const configs = await Promise.all(
  ruleFiles.map(async (file) => (await import(new URL(file, rulesDir))).default),
);

export default defineConfig(configs.flat());

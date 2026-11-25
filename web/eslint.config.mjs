import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";

const sinUseEffect =
  "useEffect está prohibido. Calcula el valor durante el render o muévelo a un handler de evento.";

// Código generado por shadcn (pnpm dlx shadcn add). No se edita a mano.
const vendorShadcn = ["src/components/ui/**"];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts}"],
    ignores: vendorShadcn,
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "no-restricted-imports": ["error", {
        paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
      }],
      "no-restricted-properties": ["error", {
        object: "React", property: "useEffect", message: sinUseEffect,
      }],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);

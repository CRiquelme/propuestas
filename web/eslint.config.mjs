import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";

const sinUseEffect =
  "useEffect está prohibido. Calcula el valor durante el render o muévelo a un handler de evento.";
const sinLogicaEnComponente =
  "Los componentes solo pintan: mueve la lógica a un hook, a api/ o a lib/.";
const sinAlmacenamientoEnComponente =
  "Los componentes no leen almacenamiento ni cookies: muévelo a un hook o a lib/.";

// Código generado por shadcn (pnpm dlx shadcn add). No se edita a mano.
const vendorShadcn = ["src/components/ui/**"];

const featureComponents = ["src/features/*/components/**/*.{ts,tsx}"];

// TEMPORAL: se vacía en 009 (editor) y 010 (workspace)
const temporalComponentExceptions = [
  "src/features/proposals/components/editor.tsx",
  "src/features/proposals/components/proposals-workspace.tsx",
];

const componentRules = {
  "no-restricted-imports": ["error", {
    paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
    patterns: [
      { group: ["@tanstack/react-query"], message: sinLogicaEnComponente },
      { group: ["**/api", "**/api/**", "**/stores", "**/stores/**", "**/lib/last-opened"], message: sinLogicaEnComponente },
    ],
  }],
  "no-restricted-properties": ["error", {
    object: "React", property: "useEffect", message: sinUseEffect,
  }, {
    object: "window", property: "localStorage", message: sinAlmacenamientoEnComponente,
  }, {
    object: "window", property: "sessionStorage", message: sinAlmacenamientoEnComponente,
  }, {
    object: "document", property: "cookie", message: sinAlmacenamientoEnComponente,
  }],
  "no-restricted-globals": ["error",
    { name: "localStorage", message: sinAlmacenamientoEnComponente },
    { name: "sessionStorage", message: sinAlmacenamientoEnComponente },
  ],
  "max-lines": ["error", { max: 120, skipBlankLines: true, skipComments: true }],
};

const componentRulesOff = Object.fromEntries(
  Object.keys(componentRules).map((rule) => [rule, "off"]),
);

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
  {
    files: featureComponents,
    ignores: temporalComponentExceptions,
    rules: componentRules,
  },
  {
    files: temporalComponentExceptions,
    rules: componentRulesOff,
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);

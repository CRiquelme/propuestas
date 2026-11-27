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

const componentRules = {
  "no-restricted-imports": [
    "error",
    {
      paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
      patterns: [
        { group: ["@tanstack/react-query"], message: sinLogicaEnComponente },
        { group: ["@/components/ui/table"], message: "Usa DataTable de @/components/data-table." },
        {
          group: ["@/components/ui/alert-dialog"],
          message: "Usa ConfirmDialog de @/components/confirm-dialog.",
        },
        {
          group: ["**/api", "**/api/**", "**/stores", "**/stores/**", "**/lib/last-opened"],
          message: sinLogicaEnComponente,
        },
      ],
    },
  ],
  "no-restricted-properties": [
    "error",
    {
      object: "React",
      property: "useEffect",
      message: sinUseEffect,
    },
    {
      object: "window",
      property: "localStorage",
      message: sinAlmacenamientoEnComponente,
    },
    {
      object: "window",
      property: "sessionStorage",
      message: sinAlmacenamientoEnComponente,
    },
    {
      object: "document",
      property: "cookie",
      message: sinAlmacenamientoEnComponente,
    },
  ],
  "no-restricted-globals": [
    "error",
    { name: "localStorage", message: sinAlmacenamientoEnComponente },
    { name: "sessionStorage", message: sinAlmacenamientoEnComponente },
  ],
  "max-lines": ["error", { max: 120, skipBlankLines: true, skipComments: true }],
};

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
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "React",
          property: "useEffect",
          message: sinUseEffect,
        },
      ],
    },
  },
  {
    files: featureComponents,
    rules: componentRules,
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='button']",
          message: "Usa Button de @/components/ui/button, no <button> html.",
        },
        {
          selector: "JSXOpeningElement[name.name='Button'] > JSXAttribute[name.name='className']",
          message:
            "Button no lleva className: usa variant y size. Si falta una variante, anótalo en el reporte.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

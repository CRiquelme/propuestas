import { fileURLToPath } from "node:url";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";
import { noParentImportsPattern } from "../feature-rules.mjs";

const sinUseEffect =
  "useEffect está prohibido. Calcula el valor durante el render o muévelo a un handler de evento.";
const sinLogicaEnComponente =
  "Los componentes solo pintan: mueve la lógica a un hook, a api/ o a lib/.";
const sinAlmacenamientoEnComponente =
  "Los componentes no leen almacenamiento ni cookies: muévelo a un hook o a lib/.";

export const vendorShadcn = ["src/components/ui/**"];
export const featureComponents = ["src/features/*/components/**/*.{ts,tsx}"];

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
        noParentImportsPattern,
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
};

const config = [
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
      parserOptions: {
        projectService: true,
        tsconfigRootDir: fileURLToPath(new URL("../../", import.meta.url)),
      },
    },
    rules: {
      // 046: handlers on* van en expresión sin bloque; no forzar llaves por void.
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
          patterns: [noParentImportsPattern],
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
  { files: featureComponents, rules: componentRules },
  {
    files: ["**/*.test.{ts,tsx,mjs}", "e2e/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
        },
      ],
    },
  },
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
    ],
  },
];

export default config;

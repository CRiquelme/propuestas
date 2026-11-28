import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";
import { designRules, designSyntax, featureComponentRules, local } from "./eslint/design-rules.mjs";
import { apiLocal } from "./eslint/api-rules.mjs";
import {
  copySyntax,
  noParentImportsPattern,
  typesHelpersSyntax,
  viewStateSyntax,
} from "./eslint/feature-rules.mjs";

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
  {
    files: featureComponents,
    rules: componentRules,
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/**"],
    plugins: { local },
    rules: designRules,
  },
  {
    files: ["src/features/*/components/**/*.tsx"],
    rules: featureComponentRules,
  },
  {
    files: ["src/features/*/components/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...designSyntax,
        ...typesHelpersSyntax,
        ...copySyntax,
        ...viewStateSyntax,
      ],
    },
  },
  {
    files: ["src/app/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", ...designSyntax, ...copySyntax],
    },
  },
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
    files: ["src/**/*.{ts,tsx,mts}"],
    ignores: ["src/components/ui/**", "src/features/*/api/**", "src/lib/api-request.ts"],
    plugins: { apiLocal },
    rules: { "apiLocal/no-raw-fetch": "error" },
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

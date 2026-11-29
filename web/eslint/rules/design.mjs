import { designRules, designSyntax, featureComponentRules, local } from "../design-rules.mjs";
import { copySyntax, typesHelpersSyntax, viewStateSyntax } from "../feature-rules.mjs";

const componentFiles = ["src/features/*/components/**/*.tsx"];

const config = [
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/**"],
    plugins: { local },
    rules: designRules,
  },
  { files: componentFiles, rules: featureComponentRules },
  {
    files: componentFiles,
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
];

export default config;

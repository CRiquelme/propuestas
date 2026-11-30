import { designSyntax } from "../design-rules.mjs";
import { copySyntax, typesHelpersSyntax, viewStateSyntax } from "../feature-rules.mjs";

const mensaje = "Los tipos van en types.ts de la feature; los .tsx solo pintan componentes.";

export const noTypesSyntax = [
  { selector: "TSTypeAliasDeclaration", message: mensaje },
  { selector: "TSInterfaceDeclaration", message: mensaje },
];

const config = [
  {
    files: ["src/features/proposals/components/**/*.tsx"],
    ignores: [
      "src/features/proposals/components/editor/editor.tsx",
      "src/features/proposals/components/workspace/workspace-empty.tsx",
      "src/features/proposals/components/workspace/workspace-skeleton.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...designSyntax,
        ...typesHelpersSyntax,
        ...copySyntax,
        ...viewStateSyntax,
        ...noTypesSyntax,
      ],
    },
  },
];

export default config;

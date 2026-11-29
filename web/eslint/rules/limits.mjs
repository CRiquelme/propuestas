export const limits = {
  "max-lines": ["error", { max: 120, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["error", { max: 50, skipBlankLines: true, skipComments: true }],
  complexity: ["error", 10],
};

const controlledFiles = [
  "src/features/proposals/hooks/use-autosave.ts",
  "src/features/proposals/hooks/use-proposals-workspace.ts",
  "src/features/proposals/lib/save-controller.ts",
];

const config = [{ files: controlledFiles, rules: limits }];

export default config;

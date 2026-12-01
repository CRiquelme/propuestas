function relativeName(context) {
  const absolute = String(context.filename ?? context.getFilename()).replace(/\\/g, "/");
  const cwd = String(context.cwd ?? process.cwd())
    .replace(/\\/g, "/")
    .replace(/\/$/, "");
  return absolute.startsWith(`${cwd}/`) ? absolute.slice(cwd.length + 1) : absolute;
}

export const noTypesOutsideCentralRule = {
  meta: {
    type: "problem",
    docs: { description: "Types e interfaces solo en src/types/index.ts" },
    schema: [],
    messages: {
      forbidden: "Los type/interface van solo en src/types/index.ts (o en tests *.test.ts(x)).",
    },
  },
  create(context) {
    const filename = relativeName(context);
    if (filename === "src/types/index.ts") return {};
    if (/\.test\.tsx?$/.test(filename)) return {};
    const report = (node) => context.report({ node, messageId: "forbidden" });
    return {
      TSTypeAliasDeclaration: report,
      TSInterfaceDeclaration: report,
    };
  },
};

export const noTypesOutsideCentralSyntax = [
  {
    selector: "TSTypeAliasDeclaration",
    message: "Los type/interface van solo en src/types/index.ts (o en tests *.test.ts(x)).",
  },
  {
    selector: "TSInterfaceDeclaration",
    message: "Los type/interface van solo en src/types/index.ts (o en tests *.test.ts(x)).",
  },
];

const plugin = { rules: { "no-types-outside-central": noTypesOutsideCentralRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { typesCentral: plugin },
    rules: { "typesCentral/no-types-outside-central": "error" },
  },
];

export default config;

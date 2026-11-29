const apiBoundary = /^src\/features\/[^/]+\/api\//;
const apiRequest = "src/lib/api-request.ts";

function relativeFilename(context) {
  const absolute = (context.filename ?? context.getFilename()).replace(/\\/g, "/");
  const cwd = (context.cwd ?? process.cwd()).replace(/\\/g, "/").replace(/\/$/, "");
  return absolute.startsWith(`${cwd}/`) ? absolute.slice(cwd.length + 1) : absolute;
}

function isConstAssertion(node, sourceCode) {
  return node.type === "TSAsExpression" && sourceCode.getText(node.typeAnnotation) === "const";
}

function usesSafeParse(node, sourceCode) {
  if (sourceCode.getText(node.expression).includes(".safeParse(")) return true;
  return (sourceCode.getAncestors?.(node) ?? []).some(
    (ancestor) =>
      ancestor.type === "CallExpression" &&
      ancestor.callee.type === "MemberExpression" &&
      ancestor.callee.property.type === "Identifier" &&
      ancestor.callee.property.name === "safeParse",
  );
}

export const noUnvalidatedApiCastRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "El borde API debe validar respuestas con Zod safeParse antes de afirmar un tipo",
    },
    schema: [],
    messages: {
      unvalidatedCast:
        "El borde API necesita Zod safeParse antes de afirmar un tipo; valida la respuesta con un esquema.",
    },
  },
  create(context) {
    const filename = relativeFilename(context);
    if (!apiBoundary.test(filename) && filename !== apiRequest) return {};
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const report = (node) => context.report({ node, messageId: "unvalidatedCast" });
    return {
      TSAsExpression(node) {
        if (isConstAssertion(node, sourceCode) || usesSafeParse(node, sourceCode)) return;
        report(node);
      },
      TSTypeAssertion(node) {
        if (usesSafeParse(node, sourceCode)) return;
        report(node);
      },
    };
  },
};

export const zodApi = { rules: { "no-unvalidated-api-cast": noUnvalidatedApiCastRule } };

const config = [
  {
    files: ["src/features/*/api/**/*.ts", "src/lib/api-request.ts"],
    ignores: ["**/*.test.ts"],
    plugins: { zodApi },
    rules: { "zodApi/no-unvalidated-api-cast": "error" },
  },
];

export default config;

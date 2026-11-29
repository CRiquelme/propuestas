function isComponentName(name) {
  return typeof name === "string" && /^[A-Z]/.test(name);
}

function isJsx(node) {
  return Boolean(node) && (node.type === "JSXElement" || node.type === "JSXFragment");
}

function returnsJsx(node) {
  if (!node) return false;
  if (isJsx(node)) return true;
  if (node.type !== "BlockStatement") return false;
  return node.body.some(
    (statement) => statement.type === "ReturnStatement" && isJsx(statement.argument),
  );
}

function functionComponentName(node) {
  if (node.type === "FunctionDeclaration" && isComponentName(node.id?.name)) {
    return returnsJsx(node.body) ? node.id.name : null;
  }
  return null;
}

function variableComponentNames(node) {
  const names = [];
  for (const declarator of node.declarations) {
    if (declarator.id.type !== "Identifier" || !isComponentName(declarator.id.name)) continue;
    const init = declarator.init;
    if (!init) continue;
    const fn =
      init.type === "ArrowFunctionExpression" || init.type === "FunctionExpression" ? init : null;
    if (fn && returnsJsx(fn.body)) names.push(declarator.id.name);
  }
  return names;
}

export const noMultiCompRule = {
  meta: {
    type: "problem",
    docs: { description: "Solo un componente por archivo fuera de ui" },
    schema: [],
    messages: {
      multi:
        "Un archivo fuera de ui solo puede exportar un componente; mueve '{{name}}' a su propio archivo.",
    },
  },
  create(context) {
    const exported = [];
    return {
      ExportNamedDeclaration(node) {
        const declaration = node.declaration;
        if (!declaration) return;
        if (declaration.type === "FunctionDeclaration") {
          const name = functionComponentName(declaration);
          if (name) exported.push({ node: declaration, name });
          return;
        }
        if (declaration.type === "VariableDeclaration") {
          for (const name of variableComponentNames(declaration)) {
            exported.push({ node: declaration, name });
          }
        }
      },
      "Program:exit"() {
        if (exported.length <= 1) return;
        for (const entry of exported.slice(1)) {
          context.report({ node: entry.node, messageId: "multi", data: { name: entry.name } });
        }
      },
    };
  },
};

export const multiCompLocal = { rules: { "no-multi-comp": noMultiCompRule } };

const config = [
  {
    files: ["src/features/auth/components/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { multiCompLocal },
    rules: { "multiCompLocal/no-multi-comp": "error" },
  },
];

export default config;

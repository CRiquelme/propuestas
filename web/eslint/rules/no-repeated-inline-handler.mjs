function componentName(fn, ancestors) {
  if (fn.type === "FunctionDeclaration" && fn.id) return fn.id.name;
  for (let i = ancestors.indexOf(fn) - 1; i >= 0; i -= 1) {
    const node = ancestors[i];
    if (node.type === "VariableDeclarator" && node.init === fn && node.id.type === "Identifier")
      return node.id.name;
  }
  return null;
}
function normalized(node, params) {
  if (!node || typeof node !== "object") return node;
  if (Array.isArray(node)) return node.map((item) => normalized(item, params));
  if (["Literal", "StringLiteral", "NumericLiteral"].includes(node.type))
    return { type: "Literal" };
  if (node.type === "Identifier" && params.has(node.name))
    return { type: "Identifier", name: "$event" };
  const result = {};
  for (const [key, value] of Object.entries(node)) {
    if (["parent", "loc", "range", "start", "end", "comments", "tokens"].includes(key)) continue;
    result[key] = normalized(value, params);
  }
  return result;
}
export const noRepeatedInlineHandlerRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Evita repetir handlers JSX inline con la misma estructura en un componente",
    },
    schema: [],
    messages: {
      repeated: "Handler inline repetido en este componente; extrae una función reutilizable.",
    },
  },
  create(context) {
    const handlersByComponent = new Map();
    return {
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier" || !/^on[A-Z]/.test(node.name.name)) return;
        const expression =
          node.value?.type === "JSXExpressionContainer" ? node.value.expression : null;
        if (
          !expression ||
          !["ArrowFunctionExpression", "FunctionExpression"].includes(expression.type)
        )
          return;
        const ancestors = context.sourceCode.getAncestors(node);
        let component = null;
        for (let i = ancestors.length - 1; i >= 0; i -= 1) {
          const candidate = ancestors[i];
          if (
            !["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(
              candidate.type,
            )
          )
            continue;
          const name = candidate.id?.name || componentName(candidate, ancestors);
          if (name && /^[A-Z]/.test(name)) {
            component = candidate;
            break;
          }
        }
        if (!component) return;
        const params = new Set(
          expression.params
            .filter((param) => param.type === "Identifier")
            .map((param) => param.name),
        );
        const signature = node.name.name + JSON.stringify(normalized(expression, params));
        if (!handlersByComponent.has(component)) handlersByComponent.set(component, new Map());
        const signatures = handlersByComponent.get(component);
        if (!signatures.has(signature)) signatures.set(signature, []);
        signatures.get(signature).push(node);
      },
      "Program:exit"() {
        for (const signatures of handlersByComponent.values()) {
          for (const nodes of signatures.values()) {
            for (const node of nodes.slice(1)) context.report({ node, messageId: "repeated" });
          }
        }
      },
    };
  },
};
export const noRepeatedInlineHandlerLocal = {
  rules: { "no-repeated-inline-handler": noRepeatedInlineHandlerRule },
};
const config = [
  {
    files: ["src/features/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { noRepeatedInlineHandlerLocal },
    rules: { "noRepeatedInlineHandlerLocal/no-repeated-inline-handler": "error" },
  },
];
export default config;

/**
 * Candado 046: en el mismo contenedor JSX, no pares adyacentes {X && ...}{!X && ...}.
 * Usa el ternario exclusivo X ? ... : ... .
 */

export const NO_NEGATED_JSX_SIBLING_MESSAGE =
  "Par adyacente {cond && ...}{!cond && ...} sobre la misma condición: usa el ternario cond ? ... : ... .";

function unwrapUnaryNot(node) {
  let current = node;
  let negated = false;
  while (current?.type === "UnaryExpression" && current.operator === "!") {
    negated = !negated;
    current = current.argument;
  }
  return { node: current, negated };
}

function conditionKey(node) {
  if (!node) return null;
  if (node.type === "Identifier") return `id:${node.name}`;
  if (node.type === "MemberExpression" && !node.computed && node.property.type === "Identifier") {
    const objectKey = conditionKey(node.object);
    if (!objectKey) return null;
    return `${objectKey}.${node.property.name}`;
  }
  return null;
}

function logicalAndBranches(expression) {
  if (expression?.type !== "LogicalExpression" || expression.operator !== "&&") return null;
  const { node, negated } = unwrapUnaryNot(expression.left);
  const key = conditionKey(node);
  if (!key) return null;
  return { key, negated };
}

function jsxExpressionChild(child) {
  if (child?.type !== "JSXExpressionContainer") return null;
  return logicalAndBranches(child.expression);
}

function isIgnorableWhitespace(child) {
  return child?.type === "JSXText" && child.value.trim() === "";
}

function reportAdjacentNegatedPairs(context, children) {
  const meaningful = [];
  for (const child of children ?? []) {
    if (isIgnorableWhitespace(child)) continue;
    meaningful.push(child);
  }
  for (let index = 0; index < meaningful.length - 1; index += 1) {
    const left = jsxExpressionChild(meaningful[index]);
    const right = jsxExpressionChild(meaningful[index + 1]);
    if (!left || !right) continue;
    if (left.key !== right.key) continue;
    if (left.negated === right.negated) continue;
    context.report({ node: meaningful[index], messageId: "negatedSibling" });
  }
}

export const noNegatedJsxSiblingRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Prohíbe hermanos JSX adyacentes {X && ...} y {!X && ...} sobre la misma condición",
    },
    schema: [],
    messages: {
      negatedSibling: NO_NEGATED_JSX_SIBLING_MESSAGE,
    },
  },
  create(context) {
    return {
      JSXElement(node) {
        reportAdjacentNegatedPairs(context, node.children);
      },
      JSXFragment(node) {
        reportAdjacentNegatedPairs(context, node.children);
      },
    };
  },
};

export const noNegatedJsxSiblingLocal = {
  rules: { "no-negated-jsx-sibling": noNegatedJsxSiblingRule },
};

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { noNegatedJsxSiblingLocal },
    rules: { "noNegatedJsxSiblingLocal/no-negated-jsx-sibling": "error" },
  },
];

export default config;

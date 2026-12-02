/**
 * Candado 046: handlers on* inline sin BlockStatement.
 * Una expresión de una línea va sin llaves; varias sentencias van a un handler nombrado
 * (arriba del return, o hook/lib en componentes de feature).
 */

export const NO_BLOCK_JSX_HANDLERS_MESSAGE =
  "Handler on* inline sin bloque { }: usa expresión de una línea (onClick={() => onSave()}) o un handler nombrado si hay varias sentencias.";

export const noBlockJsxHandlersRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Prohíbe BlockStatement en handlers flecha/función inline de props on* en JSX",
    },
    schema: [],
    messages: {
      noBlock: NO_BLOCK_JSX_HANDLERS_MESSAGE,
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.type !== "JSXIdentifier" || !/^on[A-Z]/.test(node.name.name)) return;
        const expression =
          node.value?.type === "JSXExpressionContainer" ? node.value.expression : null;
        if (
          !expression ||
          !["ArrowFunctionExpression", "FunctionExpression"].includes(expression.type)
        ) {
          return;
        }
        if (expression.body?.type !== "BlockStatement") return;
        context.report({ node: expression, messageId: "noBlock" });
      },
    };
  },
};

export const noBlockJsxHandlersLocal = {
  rules: { "no-block-jsx-handlers": noBlockJsxHandlersRule },
};

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { noBlockJsxHandlersLocal },
    rules: { "noBlockJsxHandlersLocal/no-block-jsx-handlers": "error" },
  },
];

export default config;

export const overscrollContainRule = {
  meta: {
    type: "problem",
    docs: { description: "Exige overscroll-contain en contenedores desplazables clave" },
    schema: [],
    messages: {
      missing:
        "ScrollArea y SheetContent deben llevar overscroll-contain para evitar rebote de scroll.",
    },
  },
  create(context) {
    const targets = new Set(["ScrollArea", "SheetContent"]);
    function hasOverscrollContain(attributes) {
      return attributes.some((attribute) => {
        if (attribute.type !== "JSXAttribute" || attribute.name?.name !== "className") return false;
        const { value } = attribute;
        if (value?.type === "Literal") return String(value.value).includes("overscroll-contain");
        if (value?.type !== "JSXExpressionContainer") return false;
        const expr = value.expression;
        if (expr.type === "Literal") return String(expr.value).includes("overscroll-contain");
        if (expr.type === "TemplateLiteral") {
          return expr.quasis.some((q) => q.value.raw.includes("overscroll-contain"));
        }
        return false;
      });
    }

    return {
      JSXOpeningElement(node) {
        const name = node.name?.name;
        if (!targets.has(name)) return;
        if (hasOverscrollContain(node.attributes)) return;
        context.report({ node, messageId: "missing" });
      },
    };
  },
};

export const overscrollContainLocal = { rules: { "overscroll-contain": overscrollContainRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { overscrollContainLocal },
    rules: { "overscrollContainLocal/overscroll-contain": "error" },
  },
];

export default config;

export const ariaLiveRule = {
  meta: {
    type: "problem",
    docs: { description: "Exige aria-live en regiones role=status o role=alert" },
    schema: [],
    messages: {
      missing:
        'Las regiones con role="status" o role="alert" deben llevar aria-live para anunciar cambios dinámicos.',
    },
  },
  create(context) {
    function roleValue(attribute) {
      if (attribute.name?.name !== "role") return null;
      const { value } = attribute;
      if (value?.type === "Literal") return value.value;
      if (value?.type !== "JSXExpressionContainer") return null;
      const expression = value.expression;
      if (expression.type === "Literal") return expression.value;
      return null;
    }

    function hasAriaLive(attributes) {
      return attributes.some(
        (attribute) => attribute.type === "JSXAttribute" && attribute.name?.name === "aria-live",
      );
    }

    return {
      JSXOpeningElement(node) {
        const role = node.attributes
          .map(roleValue)
          .find((value) => value === "status" || value === "alert");
        if (role === undefined) return;
        if (hasAriaLive(node.attributes)) return;
        context.report({ node, messageId: "missing" });
      },
    };
  },
};

export const ariaLiveLocal = { rules: { "aria-live": ariaLiveRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { ariaLiveLocal },
    rules: { "ariaLiveLocal/aria-live": "error" },
  },
];

export default config;

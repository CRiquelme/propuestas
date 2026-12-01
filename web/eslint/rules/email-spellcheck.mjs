export const emailSpellcheckRule = {
  meta: {
    type: "problem",
    docs: { description: "Exige spellCheck={false} en inputs de email" },
    schema: [],
    messages: {
      missing: 'Los inputs type="email" deben llevar spellCheck={false}.',
    },
  },
  create(context) {
    function isEmailType(attribute) {
      if (attribute.name?.name !== "type") return false;
      const { value } = attribute;
      if (value?.type === "Literal") return value.value === "email";
      if (value?.type !== "JSXExpressionContainer") return false;
      const expression = value.expression;
      return expression.type === "Literal" && expression.value === "email";
    }

    function hasSpellcheckFalse(attributes) {
      return attributes.some((attribute) => {
        if (attribute.type !== "JSXAttribute" || attribute.name?.name !== "spellCheck")
          return false;
        const { value } = attribute;
        if (value?.type === "JSXExpressionContainer") {
          const expression = value.expression;
          if (expression.type === "Literal") return expression.value === false;
          if (expression.type === "Identifier") return expression.name === "false";
        }
        return false;
      });
    }

    return {
      JSXOpeningElement(node) {
        if (!node.attributes.some(isEmailType)) return;
        if (hasSpellcheckFalse(node.attributes)) return;
        context.report({ node, messageId: "missing" });
      },
    };
  },
};

export const emailSpellcheckLocal = { rules: { "email-spellcheck": emailSpellcheckRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { emailSpellcheckLocal },
    rules: { "emailSpellcheckLocal/email-spellcheck": "error" },
  },
];

export default config;

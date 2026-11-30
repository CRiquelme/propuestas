const mensaje =
  "En features no hay Card de relleno: pinta el contenido directo sin envoltorio sin semántica.";

function esCard(value) {
  return typeof value === "string" && value.endsWith("/components/ui/card");
}

export const noCardRule = {
  meta: {
    type: "problem",
    docs: { description: "Prohíbe Card de relleno en componentes de features" },
    schema: [],
    messages: { relleno: mensaje },
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (esCard(node.source.value)) {
          context.report({ node, messageId: "relleno" });
        }
      },
    };
  },
};

export const cardLocal = { rules: { "no-card": noCardRule } };

const config = [
  {
    files: ["src/features/**/*.{ts,tsx}"],
    plugins: { cardLocal },
    rules: { "cardLocal/no-card": "error" },
  },
];

export default config;

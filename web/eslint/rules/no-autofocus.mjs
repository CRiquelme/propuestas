export const noAutofocusRule = {
  meta: {
    type: "problem",
    docs: { description: "Evita autoFocus en controles interactivos" },
    schema: [],
    messages: {
      noAutofocus:
        "No uses autoFocus: degrada la UX móvil y roba el foco. Enfoca con ref solo si el usuario lo pidió explícitamente.",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name !== "autoFocus") return;
        context.report({ node, messageId: "noAutofocus" });
      },
    };
  },
};

export const noAutofocusLocal = { rules: { "no-autofocus": noAutofocusRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { noAutofocusLocal },
    rules: { "noAutofocusLocal/no-autofocus": "error" },
  },
];

export default config;

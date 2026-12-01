const TEXT_PROPS = new Set(["placeholder", "aria-label", "title"]);

function isIgnorableText(value) {
  const text = String(value ?? "").trim();
  if (text === "") return true;
  return /^[\d\s.,;:!?¿¡\-–—·•…'"()[\]{}]+$/u.test(text);
}

export const noHardcodedUiTextRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Prohíbe texto literal visible en JSX de features; usa @/i18n/es",
    },
    schema: [],
    messages: {
      jsxText: "Texto visible hardcodeado: muévelo a web/src/i18n/es.ts y usa {messages.…}.",
      propText:
        "Prop de texto literal ({{prop}}): muévela a web/src/i18n/es.ts y usa {messages.…}.",
    },
  },
  create(context) {
    return {
      JSXText(node) {
        if (isIgnorableText(node.value)) return;
        context.report({ node, messageId: "jsxText" });
      },
      JSXAttribute(node) {
        const name = node.name?.name;
        if (!TEXT_PROPS.has(name)) return;
        const value = node.value;
        if (!value || value.type !== "Literal") return;
        if (typeof value.value !== "string") return;
        if (isIgnorableText(value.value)) return;
        context.report({ node: value, messageId: "propText", data: { prop: name } });
      },
    };
  },
};

export const noHardcodedUiTextLocal = {
  rules: { "no-hardcoded-ui-text": noHardcodedUiTextRule },
};

const config = [
  {
    files: ["src/features/**/*.{ts,tsx}"],
    plugins: { noHardcodedUiTextLocal },
    rules: { "noHardcodedUiTextLocal/no-hardcoded-ui-text": "error" },
  },
];

export default config;

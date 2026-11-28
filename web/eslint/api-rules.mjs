const permitido = /^src\/features\/[^/]+\/api\//;
const apiRequest = "src/lib/api-request.ts";

export const noRawFetchRule = {
  meta: {
    type: "problem",
    docs: {
      description: "fetch y XMLHttpRequest solo en la capa api de una feature o en api-request.ts",
    },
    schema: [],
    messages: {
      rawFetch:
        "{{kind}} solo se usa en src/features/<feature>/api/ o en src/lib/api-request.ts: mueve la llamada ahí.",
    },
  },
  create(context) {
    const absolute = (context.filename ?? context.getFilename()).replace(/\\/g, "/");
    const cwd = (context.cwd ?? process.cwd()).replace(/\\/g, "/").replace(/\/$/, "");
    const filename = absolute.startsWith(`${cwd}/`) ? absolute.slice(cwd.length + 1) : absolute;
    if (!filename.startsWith("src/")) return {};
    if (permitido.test(filename) || filename.endsWith(apiRequest)) return {};

    const reportar = (node, kind) =>
      context.report({ node, messageId: "rawFetch", data: { kind } });

    return {
      CallExpression(node) {
        const callee = node.callee;
        const directo = callee.type === "Identifier" && callee.name === "fetch";
        const global =
          callee.type === "MemberExpression" &&
          callee.object.type === "Identifier" &&
          ["window", "globalThis"].includes(callee.object.name) &&
          callee.property.type === "Identifier" &&
          callee.property.name === "fetch";
        if (directo || global) reportar(node, "fetch");
      },
      NewExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "XMLHttpRequest") {
          reportar(node, "XMLHttpRequest");
        }
      },
    };
  },
};

export const apiLocal = { rules: { "no-raw-fetch": noRawFetchRule } };

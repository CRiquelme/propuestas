/**
 * Candado de la 042 (t415u): si un mismo componente de formulario/vista recibe `mode`
 * en distintas rutas de app, cada uso debe llevar `key` para forzar remount y no
 * reutilizar estado (fieldErrors, foco, etc.) al navegar entre pantallas.
 */

function relativeName(context) {
  const absolute = String(context.filename ?? context.getFilename()).replace(/\\/g, "/");
  const cwd = String(context.cwd ?? process.cwd())
    .replace(/\\/g, "/")
    .replace(/\/$/, "");
  return absolute.startsWith(`${cwd}/`) ? absolute.slice(cwd.length + 1) : absolute;
}

function attrName(attribute) {
  return attribute?.name?.name ?? attribute?.name?.namespace?.name;
}

function hasJsxAttribute(node, name) {
  return (node.attributes ?? []).some(
    (attribute) => attribute.type === "JSXAttribute" && attrName(attribute) === name,
  );
}

function jsxTagName(node) {
  const name = node.name;
  if (!name) return null;
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXMemberExpression") {
    const object = name.object?.name;
    const property = name.property?.name;
    if (object && property) return `${object}.${property}`;
  }
  return null;
}

export const ROUTE_MODE_KEY_MESSAGE =
  'Mismo componente con prop mode en más de una ruta de app sin key: React puede reutilizar la instancia client y conservar estado (errores, foco). Añade key={mode} o un key literal por ruta, p. ej. <AuthForm key="login" mode="login" />.';

/**
 * Analiza fuentes de page.tsx y reporta usos de componentes con `mode` en ≥2 rutas
 * que no llevan `key` (remount).
 * @param {Array<{ file: string, code: string }>} pages
 * @returns {string[]}
 */
export function analyzeRouteModeKeys(pages) {
  /** @type {Map<string, Array<{ file: string, tag: string, hasKey: boolean, snippet: string }>>} */
  const byTag = new Map();

  for (const { file, code } of pages) {
    const re = /<([A-Z][\w.]*)\b([^>]*?)(\/?)>/g;
    let match = re.exec(code);
    while (match) {
      const [, tag, attrs, selfClosing] = match;
      if (!/\bmode\s*=/.test(attrs)) {
        match = re.exec(code);
        continue;
      }
      // Ignora etiquetas de apertura con hijos si el match no es self-closing y
      // el resto del archivo no importa: en page.tsx los forms suelen ser self-closing.
      void selfClosing;
      const hasKey = /\bkey\s*=/.test(attrs);
      const snippet = match[0].replace(/\s+/g, " ").trim();
      const list = byTag.get(tag) ?? [];
      list.push({ file, tag, hasKey, snippet });
      byTag.set(tag, list);
      match = re.exec(code);
    }
  }

  /** @type {string[]} */
  const issues = [];
  for (const [tag, usages] of byTag) {
    const files = new Set(usages.map((usage) => usage.file));
    if (files.size < 2) continue;
    for (const usage of usages) {
      if (usage.hasKey) continue;
      issues.push(
        `${usage.file}: <${tag} mode=...> sin key. ${ROUTE_MODE_KEY_MESSAGE} Uso: ${usage.snippet}`,
      );
    }
  }
  return issues;
}

export const routeModeKeyRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "En page.tsx de app, un componente con prop mode debe llevar key para forzar remount entre rutas",
    },
    schema: [],
    messages: {
      missingKey:
        '{{file}}: <{{tag}} mode=...> sin key. Mismo componente con mode distinto en más de una ruta reutiliza estado entre pantallas. Añade key={mode} o un key literal por ruta, p. ej. <AuthForm key="login" mode="login" />.',
    },
  },
  create(context) {
    const file = relativeName(context);
    return {
      JSXOpeningElement(node) {
        if (!hasJsxAttribute(node, "mode")) return;
        if (hasJsxAttribute(node, "key")) return;
        const tag = jsxTagName(node) ?? "Component";
        context.report({
          node,
          messageId: "missingKey",
          data: { file, tag },
        });
      },
    };
  },
};

export const routeModeKeyLocal = { rules: { "route-mode-key": routeModeKeyRule } };

const config = [
  {
    files: ["src/app/**/page.tsx"],
    plugins: { routeModeKeyLocal },
    rules: { "routeModeKeyLocal/route-mode-key": "error" },
  },
];

export default config;

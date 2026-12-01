const allowedAreas = new Set(["api", "components", "hooks", "lib", "stores"]);
const sharedAreas = new Set(["http", "copy", "format", "hooks"]);
const legacyImports = new Set(["lib/api-request", "lib/api-request.ts"]);
const legacy = new Set([
  "lib/api-request.ts",
  "lib/api-request.test.ts",
  "features/proposals/lib/save-controller.ts",
  "features/proposals/lib/save-controller-runtime.ts",
]);

const featureAlias = /^@\/features\/([^/]+)\/([^/]+)(?:\/(.*))?$/;
const sharedAlias = /^@\/shared\/([^/]+)\//;

function relativeName(context) {
  const absolute = String(context.filename ?? context.getFilename()).replace(/\\/g, "/");
  const cwd = String(context.cwd ?? process.cwd())
    .replace(/\\/g, "/")
    .replace(/\/$/, "");
  return absolute.startsWith(`${cwd}/`) ? absolute.slice(cwd.length + 1) : absolute;
}

export const structureRule = {
  meta: {
    type: "problem",
    docs: { description: "Estructura por área y límites entre features" },
    schema: [],
    messages: {
      area: "El área '{{area}}' no existe: usa api/, components/, hooks/, lib/, stores/ (types en @/types).",
      flatLib: "lib/ plano prohibido: mueve el archivo a lib/<subárea>/.",
      flatShared:
        "Código compartido plano prohibido: muévelo a shared/<área>/ (http, copy, format, hooks).",
      types: "Los types viven en src/types/index.ts: no crees '{{file}}' en la feature.",
      cross:
        "Import cruzado: '{{source}}' no puede entrar en otra feature; usa solo @/features/<feature>/api.",
      deepShared: "No importes archivos sueltos de src/lib o src/hooks: usa @/shared/<área>/….",
    },
  },
  create(context) {
    const filename = relativeName(context);
    const local = filename.replace(/^src\//, "");
    const parts = local.split("/");
    const feature = parts[0] === "features" ? parts[1] : undefined;
    const exempt = legacy.has(local);

    const report = (node, messageId, data) => context.report({ node, messageId, data });

    return {
      Program(node) {
        if (exempt) return;
        if (parts[0] === "lib" && parts.length === 2) {
          report(node, "flatShared", { file: local });
          return;
        }
        if (parts[0] === "hooks" && parts.length === 2) {
          report(node, "flatShared", { file: local });
          return;
        }
        if (parts[0] === "shared" && parts.length > 2 && !sharedAreas.has(parts[1])) {
          report(node, "area", { area: parts[1] });
          return;
        }
        if (parts[0] !== "features" || parts.length < 3) return;
        if (parts.at(-1) === "types.ts") {
          report(node, "types", { file: local });
          return;
        }
        if (!allowedAreas.has(parts[2])) {
          report(node, "area", { area: parts[2] });
          return;
        }
        if (parts[2] === "lib" && parts.length === 4) report(node, "flatLib");
      },
      ImportDeclaration(node) {
        const source = String(node.source.value ?? "");
        const shared = sharedAlias.exec(source);
        if (shared && !sharedAreas.has(shared[1])) {
          report(node, "area", { area: shared[1] });
          return;
        }
        const legacySource = source.replace(/^@\//, "").replace(/\.ts$/, "");
        if (/^@\/(lib|hooks)\/[^/]+$/.test(source) && !legacyImports.has(legacySource)) {
          report(node, "deepShared");
          return;
        }
        if (source === "@/types" || source.startsWith("@/types/")) return;
        const match = featureAlias.exec(source);
        if (!match) return;
        const [, targetFeature, area, rest] = match;
        if (area === "types") {
          report(node, "types", { file: source });
          return;
        }
        if (!allowedAreas.has(area)) {
          report(node, "area", { area });
          return;
        }
        if (feature === undefined || feature === targetFeature) return;
        if (area !== "api" || rest !== undefined) {
          report(node, "cross", { source });
        }
      },
    };
  },
};

const structureLocal = { rules: { structure: structureRule } };

const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { structureLocal },
    rules: { "structureLocal/structure": "error" },
  },
];

export default config;

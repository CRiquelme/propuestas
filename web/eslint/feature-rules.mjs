// Normas de la 014 (tercera ronda de componentes). Cada arreglo es el candado de un punto de Carlos.
// Lo componen design-rules.mjs (feature components y app) y lo prueba feature-rules.test.mjs.
const sel = (selector, message) => ({ selector, message });

const TOP = ":matches(Program, ExportNamedDeclaration)";
const FN = "/^(ArrowFunctionExpression|FunctionExpression)$/";

// Punto 1: en un componente solo vive su Props; tipos de dominio, helpers y constantes salen.
export const typesHelpersSyntax = [
  sel(
    "Program > :matches(TSTypeAliasDeclaration, TSInterfaceDeclaration):not([id.name=/^\\w*Props$/])",
    "Los tipos de dominio van en types.ts de la feature; en el componente solo queda Props.",
  ),
  sel(
    "ExportNamedDeclaration > :matches(TSTypeAliasDeclaration, TSInterfaceDeclaration)",
    "Un componente no exporta tipos: muévelos a types.ts de la feature.",
  ),
  sel(
    `${TOP} > FunctionDeclaration[id.name=/^[a-z]/]:not([id.name=/^build\\w*Columns$/])`,
    "Las funciones auxiliares van en lib/ (con test) o en un hook; el componente solo pinta.",
  ),
  sel(
    `${TOP} > VariableDeclaration > VariableDeclarator[id.name=/^[a-z]/][init.type=${FN}]`,
    "Las funciones auxiliares van en lib/ (con test) o en un hook; el componente solo pinta.",
  ),
  sel(
    `${TOP} > VariableDeclaration > VariableDeclarator:not([init.type=${FN}]):not([id.name=/Views$/])`,
    "Las constantes y mapas van en lib/ o en el copy de la feature, no en el componente.",
  ),
];

// Punto 2: los textos visibles viven en el archivo de copy de la feature.
const TEXT_ATTRS =
  "/^(label|aria-label|aria-description|placeholder|title|description|confirmLabel|cancelLabel|alt|tooltip)$/";
const LETTER = "/[A-Za-zÁÉÍÓÚÜáéíóúüÑñ¿¡]/";

export const copySyntax = [
  sel(
    `JSXText[value=${LETTER}]`,
    "Los textos visibles van en el copy de la feature (lib/<feature>-copy.ts o lib/copy/*.ts): usa {copy.x}.",
  ),
  sel(
    `JSXAttribute[name.name=${TEXT_ATTRS}] Literal[value=/\\S/]`,
    "Los textos visibles van en el copy de la feature: usa {copy.x} en label, aria-label, placeholder, title, etc.",
  ),
  sel(
    `JSXElement > JSXExpressionContainer > Literal[value=${LETTER}]`,
    "Los textos visibles van en el copy de la feature: usa {copy.x}.",
  ),
  sel(
    `JSXElement > JSXExpressionContainer ConditionalExpression > Literal[value=${LETTER}]`,
    "Los textos visibles van en el copy de la feature: usa {copy.x}.",
  ),
  sel(
    `JSXElement > JSXExpressionContainer > TemplateLiteral > TemplateElement[value.raw=${LETTER}]`,
    "Los textos visibles van en el copy de la feature: usa una función del copy.",
  ),
];

// Punto 3: el componente solo pinta; el estado de la vista se resuelve fuera.
export const viewStateSyntax = [
  sel(
    "IfStatement",
    "Sin if en componentes: resuelve el estado de la vista fuera (mapa estado->componente) y el componente solo pinta.",
  ),
  sel(
    "ConditionalExpression",
    "Sin ternarios en componentes: calcula el valor en el hook o en lib/, o usa un mapa.",
  ),
  sel(
    "LogicalExpression[operator=/^(\\|\\||\\?\\?)$/]",
    "Sin || ni ?? en componentes: normaliza el valor en el hook o en lib/.",
  ),
  sel(
    "FunctionDeclaration FunctionDeclaration",
    "Sin funciones declaradas dentro del componente: los handlers van en el hook.",
  ),
  sel(
    `FunctionDeclaration VariableDeclarator[init.type=${FN}]`,
    "Sin funciones declaradas dentro del componente: los handlers van en el hook.",
  ),
  sel(
    "JSXAttribute[name.name=/^on[A-Z]/] > JSXExpressionContainer > ArrowFunctionExpression > BlockStatement[body.length>1]",
    "Un handler inline solo llama a una función del hook: la lógica va en el hook o en lib/.",
  ),
  sel(
    "JSXAttribute[name.name=/^on[A-Z]/] > JSXExpressionContainer > ArrowFunctionExpression > BlockStatement > :not(ExpressionStatement)",
    "Un handler inline solo llama a una función del hook: la lógica va en el hook o en lib/.",
  ),
];

// Punto 4: toda carga se pinta con Skeleton de shadcn.
export const skeletonSyntax = [
  sel(
    "JSXAttribute[name.name='fallback'] > JSXExpressionContainer > :not(JSXElement)",
    "El fallback de Suspense es un componente *Skeleton, no texto ni null.",
  ),
  sel(
    "JSXAttribute[name.name='fallback'] > JSXExpressionContainer > JSXElement:not([openingElement.name.name=/Skeleton$/])",
    "El fallback de Suspense es un componente *Skeleton (shadcn), no texto.",
  ),
  sel(
    "JSXAttribute[name.name='className'] Literal[value=/animate-pulse/]",
    "Usa <Skeleton> de @/components/ui/skeleton, no animate-pulse a mano.",
  ),
];

// Punto 5: entre carpetas se importa con el alias @/…; `./` del mismo directorio sí, `../` no.
export const noParentImportsPattern = {
  group: ["../*"],
  message:
    "Importa con el alias @/… (p. ej. @/features/proposals/lib/items); ./ solo para el mismo directorio.",
};

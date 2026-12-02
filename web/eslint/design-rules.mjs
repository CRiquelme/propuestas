import { noRepeatedMemberAccess } from "./no-repeated-member-access.mjs";
import { skeletonSyntax } from "./feature-rules.mjs";

const sel = (selector, message) => ({ selector, message });

export const designSyntax = [
  sel(
    "JSXOpeningElement[name.name='button']",
    "Usa Button de @/components/ui/button, no <button> html.",
  ),
  sel(
    "JSXOpeningElement[name.name='Button'] > JSXAttribute[name.name='className']",
    "Button no lleva className: usa variant y size.",
  ),
  sel(
    "VariableDeclarator[id.type='Identifier'] > CallExpression.init[callee.name=/^use[A-Z]/]",
    "Destructura lo que devuelve el hook: const { a, b } = useX().",
  ),
  sel(
    "JSXOpeningElement[name.name=/^(select|option|optgroup|label|input|textarea)$/]",
    "Usa el componente de @/components/ui (NativeSelect, Label/FormField, Input, Textarea), no html crudo.",
  ),
  sel(
    "JSXExpressionContainer > ConditionalExpression[consequent.type=/^JSX/]:not([alternate.type=/^JSX/])",
    "Para una sola rama opcional usa cond && <X />; el ternario solo vale con dos ramas que pintan UI (cond ? <A /> : <B />).",
  ),
  sel(
    "JSXExpressionContainer > ConditionalExpression[alternate.type=/^JSX/]:not([consequent.type=/^JSX/])",
    "Para una sola rama opcional usa cond && <X />; el ternario solo vale con dos ramas que pintan UI (cond ? <A /> : <B />).",
  ),
  sel(
    "JSXAttribute[name.name='className'] > JSXExpressionContainer > :matches(ConditionalExpression, BinaryExpression, TemplateLiteral, LogicalExpression)",
    "Sin lógica en className: usa cva o un mapa estado->clase.",
  ),
  sel(
    "JSXAttribute[name.name='className'] CallExpression[callee.name='cn'] > :matches(ConditionalExpression, LogicalExpression)",
    "Sin condiciones dentro de cn(): usa cva.",
  ),
  sel(
    "JSXOpeningElement[name.name=/^(p|h[1-6]|span|dt|dd)$/] > JSXAttribute[name.name='className']",
    "Tipografía con <Text variant as> de @/components/text, no className en p/h*/span/dt/dd.",
  ),
  sel(
    "JSXOpeningElement[name.name='Text'] > JSXAttribute[name.name='variant'][value.value='eyebrow']",
    "Títulos sin eyebrow ni subtítulo de relleno: deja solo el título.",
  ),
  sel(
    "ExportNamedDeclaration > FunctionDeclaration[id.name=/Defaults$/]",
    "Nada de funciones *Defaults: pon los defaults en la desestructuración de props.",
  ),
  sel(
    "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/Defaults$/] > ArrowFunctionExpression",
    "Nada de funciones *Defaults: pon los defaults en la desestructuración de props.",
  ),
  sel(
    "LogicalExpression[operator='??'] > MemberExpression[object.name='defaults']",
    "Nada de ?? defaults.x: pon el default en la desestructuración.",
  ),
  ...skeletonSyntax,
];

export const local = {
  rules: { "no-repeated-member-access": noRepeatedMemberAccess },
};

export const designRules = {
  "no-restricted-syntax": ["error", ...designSyntax],
  "react/destructuring-assignment": ["error", "always"],
  "local/no-repeated-member-access": ["error", { max: 3 }],
  "no-nested-ternary": "error",
};

export const featureComponentRules = { complexity: ["error", 5] };

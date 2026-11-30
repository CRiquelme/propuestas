function isComponentName(name) {
  return typeof name === "string" && /^[A-Z]/.test(name);
}

function isStaticMemberExpression(node) {
  if (node.type !== "MemberExpression" || node.computed) return false;
  return node.object.type === "Identifier" || isStaticMemberExpression(node.object);
}

function isStaticExpression(node, allowIdentifier = true) {
  if (!node) return false;
  if (node.type === "Literal") return true;
  if (node.type === "Identifier") return allowIdentifier;
  if (node.type === "TemplateLiteral") return node.expressions.length === 0;
  return isStaticMemberExpression(node);
}

function isStaticAttribute(attribute) {
  if (attribute.type !== "JSXAttribute") return false;
  if (/^on[A-Z]/.test(attribute.name.name)) return false;
  const value = attribute.value;
  if (!value) return true;
  if (value.type === "Literal") return true;
  return value.type === "JSXExpressionContainer" && isStaticExpression(value.expression, false);
}

function isTrivialElement(node) {
  if (node.type !== "JSXElement") return false;
  if (!node.openingElement.attributes.every(isStaticAttribute)) return false;
  return node.children.every((child) => {
    if (child.type === "JSXText") return true;
    return child.type === "JSXExpressionContainer" && isStaticExpression(child.expression);
  });
}

function returnedElement(node) {
  if (node.type === "ArrowFunctionExpression" && node.body.type === "JSXElement") return node.body;
  if (node.body.type !== "BlockStatement" || node.body.body.length !== 1) return null;
  const [statement] = node.body.body;
  return statement.type === "ReturnStatement" && statement.argument?.type === "JSXElement"
    ? statement.argument
    : null;
}

export const noTrivialCompRule = {
  meta: {
    type: "problem",
    docs: { description: "Evita componentes que solo envuelven un nodo JSX estático" },
    schema: [],
    messages: {
      trivial:
        "Este componente solo envuelve un nodo JSX estático; inlinea el elemento en su único uso.",
    },
  },
  create(context) {
    const reportIfTrivial = (node, name, params, fn) => {
      if (!isComponentName(name) || params.length > 0) return;
      const element = returnedElement(fn);
      if (element && isTrivialElement(element)) context.report({ node, messageId: "trivial" });
    };

    return {
      FunctionDeclaration(node) {
        if (node.id) reportIfTrivial(node, node.id.name, node.params, node);
      },
      VariableDeclarator(node) {
        if (
          node.id.type === "Identifier" &&
          (node.init?.type === "ArrowFunctionExpression" ||
            node.init?.type === "FunctionExpression")
        ) {
          reportIfTrivial(node, node.id.name, node.init.params, node.init);
        }
      },
    };
  },
};

export const noTrivialCompLocal = { rules: { "no-trivial-comp": noTrivialCompRule } };

const config = [
  {
    files: ["src/features/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    plugins: { noTrivialCompLocal },
    rules: { "noTrivialCompLocal/no-trivial-comp": "error" },
  },
];

export default config;

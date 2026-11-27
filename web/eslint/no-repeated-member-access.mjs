export const noRepeatedMemberAccess = {
  meta: {
    type: "suggestion",
    schema: [
      { type: "object", properties: { max: { type: "integer" } }, additionalProperties: false },
    ],
    messages: { repeated: "'{{name}}' se lee {{count}} veces como {{name}}.x: destructúralo." },
  },
  create(context) {
    const max = context.options[0]?.max ?? 3;
    return {
      "Program:exit"(program) {
        const pending = [context.sourceCode.getScope(program)];
        while (pending.length > 0) {
          const scope = pending.pop();
          pending.push(...scope.childScopes);
          for (const variable of scope.variables) {
            if (variable.defs.some((def) => def.type === "ImportBinding")) continue;
            const hits = variable.references.filter((ref) => {
              const parent = ref.identifier.parent;
              if (
                parent?.type !== "MemberExpression" ||
                parent.object !== ref.identifier ||
                parent.computed
              )
                return false;
              return !(parent.parent?.type === "CallExpression" && parent.parent.callee === parent);
            });
            if (hits.length > max) {
              context.report({
                node: hits[max].identifier,
                messageId: "repeated",
                data: { name: variable.name, count: String(hits.length) },
              });
            }
          }
        }
      },
    };
  },
};

export default noRepeatedMemberAccess;

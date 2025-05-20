module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Enforce camelCase naming for @Prop-decorated fields',
      recommended: false,
    },
    schema: [],
    messages: {
      notCamelCase:
        "Property '{{name}}' is not in camelCase. Use camelCase for @Prop() fields.",
    },
  },
  create(context) {
    // Helper function to check if a string is camelCase
    const isCamelCase = (str) => {
      // Must start with lowercase letter
      if (!/^[a-z]/.test(str)) return false;

      // Must not contain uppercase letters followed by uppercase letters
      if (/[A-Z][A-Z]/.test(str)) return false;

      // Must not contain underscores
      if (/_/.test(str)) return false;

      return true;
    };

    return {
      PropertyDefinition(node) {
        const decorators = node.decorators || [];

        const hasPropDecorator = decorators.some((decorator) => {
          if (!decorator.expression) return false;

          // Handle both @Prop() and @Prop decorator syntax
          if (decorator.expression.type === 'CallExpression') {
            return decorator.expression.callee.name === 'Prop';
          }

          return decorator.expression.name === 'Prop';
        });

        if (!hasPropDecorator) return;

        const propName = node.key.name;

        if (propName === '_id') {
          return;
        }

        if (!isCamelCase(propName)) {
          context.report({
            node: node.key,
            messageId: 'notCamelCase',
            data: { name: propName },
          });
        }
      },
    };
  },
};

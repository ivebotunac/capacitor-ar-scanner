const ionic = require('@ionic/eslint-config/recommended');

module.exports = [
  {
    // TypeScript only
    ignores: ['**/build/**', '**/dist/**', 'example-app/**', '**/*.js', '**/*.mjs', '**/*.cjs'],
  },
  ...ionic,
];

const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  {
    ignores: ['**/node_modules/', '.claude/', 'data/', 'web/dist/'],
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      eqeqeq: 'error',
      // Regex dilarang secara default. Pakai fungsi bawaan (Number, String, trim, padStart, Intl, zod).
      // Kalau memang butuh, tulis eslint-disable-next-line beserta alasannya.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[regex]',
          message: 'Hindari regex. Pakai fungsi bawaan JS/library. Kalau terpaksa, beri eslint-disable dan alasannya.',
        },
        {
          selector: "NewExpression[callee.name='RegExp']",
          message: 'Hindari RegExp. Pakai fungsi bawaan JS/library.',
        },
      ],
    },
  },
  {
    files: ['web/**/*.{js,jsx}'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]

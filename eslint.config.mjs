import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default [
  {
    ignores: ['dist/**', 'docs/**', 'coverage/**', '.nyc_output/**', 'reports/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
      },
    },
  },
  {
    rules: {
      indent: ['error', 'tab'],
      quotes: ['error', 'single', { avoidEscape: true }],
      semi: ['error', 'never'],
      'max-len': ['error', { code: 140, ignoreStrings: true, ignoreComments: true }],
    },
  },
]

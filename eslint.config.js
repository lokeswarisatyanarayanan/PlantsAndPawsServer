import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const noOtherFeaturesQueries = {
  group: ['../*/queries.ts', '**/features/*/queries.ts'],
  message: "Use the other feature's service instead of its queries.",
};

const noHttp = {
  group: ['hono', 'hono/*', '@hono/*', '**/http/*', '!**/http/errors.ts'],
  message: 'Only routes know about HTTP.',
};

export default defineConfig(
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      'max-depth': ['error', 2],
      'no-nested-ternary': 'error',
    },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'max-lines': ['error', 150],
      'max-lines-per-function': ['error', 25],
    },
  },
  {
    files: ['src/features/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [noOtherFeaturesQueries] }] },
  },
  {
    files: ['src/features/**/service.ts', 'src/features/**/queries.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [noOtherFeaturesQueries, noHttp] }] },
  },
);

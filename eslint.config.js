import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

const featureNames = ['auth', 'item-bank', 'dashboard', 'notifications', 'settings', 'admin', 'response-log', 'students'];

export default [
  { ignores: ['dist', 'dist-profiling', 'dist-analyze', 'public/mockServiceWorker.js', 'coverage'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    plugins: { react, 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react/jsx-uses-vars': 'error',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  // Measuring scripts run in Node and hand functions to the browser.
  { files: ['perf/**/*.mjs'], languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  // Tests use Vitest globals.
  { files: ['**/*.test.{js,jsx}', 'src/test/**'], languageOptions: { globals: { ...globals.vitest } } },
  // Route table and DI context modules intentionally export non-component values next to components.
  { files: ['src/app/router.jsx', 'src/shared/lib/di/*.jsx'], rules: { 'react-refresh/only-export-components': 'off' } },
  // Architectural boundaries: shared must not depend on features or app.
  {
    files: ['src/shared/**/*.{js,jsx}'],
    ignores: ['**/*.test.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['@/features/*', '@/app/*', '@/mocks/*'], message: 'shared/ is the lowest layer and must not import features, app or mocks.' }] }],
    },
  },
  // Each feature may import only shared/ and itself — never another feature or app/.
  ...featureNames.map((name) => ({
    files: [`src/features/${name}/**/*.{js,jsx}`],
    ignores: ['**/*.test.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: featureNames.filter((n) => n !== name).map((n) => `@/features/${n}*`), message: 'Features are independent: communicate through the store (app/listeners.js), not direct imports.' },
          { group: ['@/app/*', '@/mocks/*'], message: 'Features must not depend on the composition root or on mocks.' },
        ],
      }],
    },
  })),
  // app/ may import features only through their public API (index.js).
  {
    files: ['src/app/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['@/features/*/*'], message: 'Import a feature through its public API: @/features/<name>.' }] }],
    },
  },
];

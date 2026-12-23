import js from '@eslint/js';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores([
    '.local-context/',
    'dist/',
    '_site/',
    '**/node_modules/',
    'e2e/test-results/',
    'e2e/playwright-report/',
  ]),
  js.configs.recommended,
  {
    files: ['script.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
  {
    files: ['scripts/**/*.js', 'e2e/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    // Callbacks passed to page.evaluate() run in the browser.
    files: ['e2e/tests/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
]);

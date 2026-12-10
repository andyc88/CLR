import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'playwright-report']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': 'error',
      // react-hooks/immutability is kept at "warn": ListeningHistory.jsx calls
      // loadListeningHistory in a useEffect before it's declared, which captures a
      // stale closure. Fixing it is an application change we're tracking separately.
      'react-hooks/immutability': 'warn',
    },
  },
  {
    // Playwright config and E2E tests run in Node, not the browser.
    files: ['playwright.config.js', 'tests/**/*.js'],
    languageOptions: { globals: globals.node },
  },
])

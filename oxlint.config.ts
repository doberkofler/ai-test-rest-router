import {linter as defaults} from './oxc.config.ts';

// Project-specific Oxlint overrides.
const rules: Partial<typeof defaults.rules> = {
	'import/no-unassigned-import': ['error', {allow: ['**/*.css', '@testing-library/jest-dom/vitest']}],
};
type OverrideType = Readonly<{files: readonly string[]; rules: Readonly<Record<string, 'off' | 'warn' | 'error'>>}>;
const overrides: OverrideType[] = [
	{
		// Tests group actions and assertions by behavior. Keep the strict type and
		// runtime rules while allowing the existing Vitest style and test scaffolding.
		files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
		rules: {
			'eslint/max-lines-per-function': 'off',
			'eslint/max-nested-callbacks': 'off',
			'eslint/no-empty-function': 'off',
			'eslint/no-throw-literal': 'off',
			'eslint/prefer-named-capture-group': 'off',
			'eslint/require-await': 'off',
			'eslint/require-unicode-regexp': 'off',
			'typescript/explicit-function-return-type': 'off',
			'typescript/explicit-module-boundary-types': 'off',
			'typescript/no-unsafe-type-assertion': 'off',
			'typescript/no-unnecessary-type-assertion': 'off',
			'typescript/only-throw-error': 'off',
			'typescript/require-await': 'off',
			'typescript/strict-boolean-expressions': 'off',
			'react/no-multi-comp': 'off',
			'unicorn/consistent-function-scoping': 'off',
			'vitest/no-conditional-expect': 'off',
			'vitest/padding-around-all': 'off',
			'vitest/padding-around-expect-groups': 'off',
			'vitest/prefer-called-once': 'off',
			'vitest/prefer-called-with': 'off',
			'vitest/prefer-expect-resolves': 'off',
			'vitest/prefer-hooks-in-order': 'off',
			'vitest/prefer-import-in-mock': 'off',
			'vitest/prefer-strict-equal': 'off',
			'vitest/require-mock-type-parameters': 'off',
			'vitest/require-to-throw-message': 'off',
		},
	},
	{
		// E2E files use the Playwright test runner, not Vitest.
		files: ['e2e/**/*.ts'],
		rules: {
			'vitest/consistent-test-filename': 'off',
			'vitest/padding-around-all': 'off',
			'vitest/padding-around-expect-groups': 'off',
		},
	},
	{
		// The shared setup file registers matchers and global test hooks once.
		files: ['client/src/test/setup.ts'],
		rules: {
			'vitest/require-top-level-describe': 'off',
		},
	},
	{
		// Server and browser diagnostics are intentional operational logging.
		files: [
			'server/src/**/*.ts',
			'client/src/env.ts',
			'client/src/services/api-client.ts',
			'client/src/components/error-boundary.tsx',
			'client/src/layouts/main-layout.tsx',
		],
		rules: {
			'eslint/no-console': 'off',
		},
	},
	{
		// Express route and CORS registration is callback based by API design.
		files: ['server/src/app.ts'],
		rules: {
			'promise/prefer-await-to-callbacks': 'off',
		},
	},
	{
		// Express Router is a factory function despite its capitalized name.
		files: ['server/src/routes/**/*.ts'],
		rules: {
			'eslint/new-cap': 'off',
		},
	},
	{
		// The theme module deliberately exports its provider and associated hook together.
		files: ['client/src/contexts/theme-provider.tsx'],
		rules: {
			'react/only-export-components': 'off',
		},
	},
	{
		// React lifecycle methods and small service helpers do not use instance state directly.
		files: ['client/src/components/error-boundary.tsx', 'server/src/services/config.service.ts'],
		rules: {
			'eslint/class-methods-use-this': 'off',
		},
	},
	{
		// React class render may return ReactNode, which includes Promise in React 19.
		files: ['client/src/components/error-boundary.tsx'],
		rules: {
			'typescript/promise-function-async': 'off',
		},
	},
	{
		// Dense MUI layouts intentionally exceed the generic JSX and function size limits.
		files: ['client/src/main.tsx', 'client/src/layouts/main-layout.tsx', 'client/src/pages/settings-page.tsx'],
		rules: {
			'eslint/max-lines-per-function': 'off',
			'react/jsx-max-depth': 'off',
		},
	},
];

const config = {
	...defaults,
	rules: {...defaults.rules, ...rules},
	overrides: [...defaults.overrides, ...overrides],
	ignorePatterns: [...defaults.ignorePatterns],
};

export default config;

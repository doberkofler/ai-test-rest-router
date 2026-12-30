import {defineConfig, devices} from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: process.env['CI'] !== undefined,
	retries: process.env['CI'] !== undefined ? 2 : 0,
	workers: process.env['CI'] !== undefined ? 1 : undefined,
	reporter: [['html', {outputFolder: './artifacts/e2e-report'}]],
	outputDir: './artifacts/e2e-results',
	timeout: 30 * 1000, // 30 seconds
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: {...devices['Desktop Chrome']},
		},
	],
	webServer: [
		{
			command: 'pnpm --filter server start',
			url: 'http://localhost:3000/api/health',
			reuseExistingServer: process.env['CI'] === undefined,
			timeout: 60 * 1000, // 60 seconds
		},
		{
			command: 'VITE_API_URL=http://localhost:3000 pnpm --filter client dev',
			url: 'http://localhost:5173',
			reuseExistingServer: process.env['CI'] === undefined,
			timeout: 60 * 1000, // 60 seconds
		},
	],
});

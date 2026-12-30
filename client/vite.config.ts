import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import {playwright} from '@vitest/browser-playwright';

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			'@shared/logic': path.resolve(import.meta.dirname, '../shared/src/index.ts'),
			'@client': path.resolve(import.meta.dirname, './src'),
		},
	},
	define: {
		__BUILD_TIMESTAMP__: JSON.stringify(new Date().toISOString()),
	},
	server: {
		proxy: {
			'/api': {
				target: 'http://localhost:3000',
				changeOrigin: true,
			},
		},
	},
	build: {
		chunkSizeWarningLimit: 1000,
	},
	test: {
		globals: true,
		browser: {
			enabled: true,
			headless: true,
			provider: playwright(),
			instances: [{browser: 'chromium'}],
		},
		setupFiles: ['./src/test/setup.ts'],
		testTimeout: 30_000,
		hookTimeout: 30_000,
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			reportsDirectory: '../artifacts/coverage/client',
			thresholds: {
				lines: 90,
				functions: 90,
				branches: 90,
				statements: 90,
			},
			include: ['src/**/*.{ts,tsx}'],
			exclude: ['**/node_modules/**', 'src/**/*.test.{ts,tsx}', 'src/test/**', 'src/shared/**', 'src/vite-env.d.ts', 'src/main.tsx', '**/*.d.ts', '**/*.css'],
		},
	},
});

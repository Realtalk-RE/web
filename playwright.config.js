import { defineConfig } from '@playwright/test';

export default defineConfig({
	expect: { timeout: process.env.CI ? 20000 : 5000 },
	webServer: { command: 'npm run build && npm run preview', port: 4173 },
	testMatch: '**/*.e2e.{ts,js}'
});

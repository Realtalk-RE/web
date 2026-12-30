import { defineConfig } from '@playwright/test';

export default defineConfig({
	use: { baseURL: 'http://localhost:4173' },
	webServer: [
		{ command: 'npm run build && npm run preview', port: 4173 },
		{
			command: 'npm run preview -- --port 4174 --strictPort',
			port: 4174,
			env: { PUBLIC_TESTING: 'on' }
		}
	],
	testMatch: '**/*.e2e.{ts,js}'
});

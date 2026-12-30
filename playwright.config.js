import { defineConfig } from '@playwright/test';

export default defineConfig({
	use: { baseURL: 'http://localhost:4173' },
	webServer: [
		{ command: 'npm run build && npm run preview', port: 4173 },
		{
			command: 'npm run preview -- --port 4174 --strictPort',
			port: 4174,
			env: { PUBLIC_TESTING: 'on' }
		},
		{ command: 'node tests/support/serve-stories.js', port: 4180, env: { PORT: '4180' } },
		{
			command: 'npm run preview -- --port 4175 --strictPort',
			port: 4175,
			env: { API_ORIGIN: 'http://localhost:4180' }
		}
	],
	testMatch: '**/*.e2e.{ts,js}'
});

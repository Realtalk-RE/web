import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const LOCAL_API = 'http://localhost:8080';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		})
	],
	optimizeDeps: {
		exclude: ['maplibre-gl']
	},
	resolve: {
		dedupe: ['maplibre-gl', '@coet/map']
	},
	server: {
		proxy: {
			// Everything under /api goes to apps/server, except market research, which this
			// web service answers itself (src/lib/server/research/serve.js).
			'^/api/(?!v1/research(/|$))': LOCAL_API
		}
	}
});

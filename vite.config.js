import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const LOCAL_API = process.env.API_ORIGIN || 'http://localhost:8080';
const API_EXCEPT_RESEARCH = '^/api/(?!v1/research(/|$))';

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
			[API_EXCEPT_RESEARCH]: LOCAL_API
		}
	}
});

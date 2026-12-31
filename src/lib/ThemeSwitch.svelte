<script>
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import { setTheme, theme } from '#lib/theme.svelte.js';
</script>

<div class="theme-switch">
	<Toggle
		title="Dark mode"
		checked={theme.name === 'dark'}
		onchange={(dark) => setTheme(dark ? 'dark' : 'light')}
	/>
</div>

<style>
	.theme-switch {
		width: fit-content;
		padding: 0 var(--rt-gutter) var(--rt-space-5);
	}
</style>

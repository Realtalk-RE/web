<script>
	import { cities } from './cities.js';

	let { code, stroke = 'var(--rt-tag-city)', strokeWidth = 1.75 } = $props();

	const market = $derived(cities[code]);
</script>

{#if market?.flag}
	<svg class="rt-city-mark" viewBox="0 0 24 24" aria-hidden="true">
		<clipPath id="rt-flag-clip"><rect x="2" y="5" width="20" height="14" rx="2.5" /></clipPath>
		<g clip-path="url(#rt-flag-clip)">
			<rect x="2" y="5" width="20" height="14" fill="#fff" />
			{#each [5, 7.15, 9.3, 11.45, 13.6, 15.75, 17.9] as y}
				<rect x="2" {y} width="20" height="1.08" fill="#B22234" />
			{/each}
			<rect x="2" y="5" width="9" height="7.5" fill="#3C3B6E" />
		</g>
		<rect x="2" y="5" width="20" height="14" rx="2.5" fill="none" stroke="#0000001f" />
	</svg>
{:else if market}
	<svg
		class="rt-city-mark"
		viewBox="0 0 24 24"
		fill="none"
		{stroke}
		stroke-width={strokeWidth}
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		{#each market.paths as d}<path {d} />{/each}
	</svg>
{/if}

<style>
	.rt-city-mark {
		flex: none;
		width: 100%;
		height: 100%;
	}
</style>

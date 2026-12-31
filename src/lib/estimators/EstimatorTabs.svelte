<script>
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
	let side = $state();

	$effect(() => {
		const chosen = active && side?.querySelector('[aria-current="page"]');
		const rail = chosen?.parentElement;
		if (rail) rail.scrollLeft = chosen.offsetLeft - (rail.clientWidth - chosen.offsetWidth) / 2;
	});
</script>

<div class="estimators-side" bind:this={side}>
	<div class="estimators">
		<TopicRail variant="pills" topics={ESTIMATORS} {active} label="Estimators" />
	</div>
</div>

<style>
	.estimators-side {
		--rt-bleed: var(--rt-gutter);
		min-width: 0;
	}
	@media (min-width: 1024px) {
		:global(.with-estimators:has(> .estimators-side)) {
			display: grid;
			grid-template-columns: calc(8.25rem - var(--rt-gutter)) minmax(0, 1fr);
			column-gap: calc(var(--rt-space-4) + var(--rt-gutter));
			align-items: start;
			box-sizing: border-box;
		}
		:global(.with-estimators > :not(.estimators-side)) {
			grid-column: 2;
			box-sizing: border-box;
			width: 100%;
		}
		.estimators-side {
			--rt-bleed: 0rem;
			grid-area: 1 / 1 / span 99;
			align-self: stretch;
			margin-left: calc(var(--rt-gutter) * -1);
			padding-left: var(--rt-space-1);
		}
		.estimators {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
		}
		.estimators > :global(.rt-topic-rail--pills) {
			flex-direction: column;
			align-items: stretch;
		}
		.estimators :global(.rt-topic-rail__pill) {
			height: 2.25rem;
			gap: var(--rt-space-1);
			padding-inline: var(--rt-space-1);
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
	}
</style>

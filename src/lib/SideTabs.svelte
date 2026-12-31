<script>
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';

	let { topics = [], active = '', label = '', onfollow, side = $bindable() } = $props();

	$effect(() => {
		const chosen = active && side?.querySelector('[aria-current="page"]');
		const rail = chosen?.parentElement;
		if (rail) rail.scrollLeft = chosen.offsetLeft - (rail.clientWidth - chosen.offsetWidth) / 2;
	});
</script>

<div class="side-tabs" bind:this={side}>
	<div class="side-tabs__list">
		<TopicRail variant="pills" {topics} {active} {label} {onfollow} />
	</div>
</div>

<style>
	.side-tabs {
		--rt-bleed: var(--rt-gutter);
		min-width: 0;
		scroll-margin-top: var(--rt-space-3);
	}
	@media (min-width: 1024px) {
		:global(.with-side-tabs:has(> .side-tabs)) {
			display: grid;
			grid-template-columns: calc(8.25rem - var(--rt-gutter)) minmax(0, 1fr);
			column-gap: calc(var(--rt-space-4) + var(--rt-gutter));
			align-items: start;
			box-sizing: border-box;
		}
		:global(.with-side-tabs > :not(.side-tabs)) {
			grid-column: 2;
			box-sizing: border-box;
			width: 100%;
		}
		.side-tabs {
			--rt-bleed: 0rem;
			grid-area: 1 / 1 / span 99;
			align-self: stretch;
			margin-left: calc(var(--rt-gutter) * -1);
			padding-left: var(--rt-space-1);
		}
		.side-tabs__list {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
		}
		.side-tabs__list > :global(.rt-topic-rail--pills) {
			flex-direction: column;
			align-items: stretch;
		}
		.side-tabs__list :global(.rt-topic-rail__pill) {
			height: auto;
			min-height: 2.25rem;
			white-space: normal;
			gap: var(--rt-space-1);
			padding-inline: var(--rt-space-1);
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
	}
</style>

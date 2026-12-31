<script>
	import Button from '#lib/components/Button/Button.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { FUNNEL_TABS } from '#lib/nav.js';
	import { setWatchRail, watchRail } from './watchRail.svelte.js';

	let { active = 'pipeline', rail = true } = $props();
</script>

<div class="funnel-tabs">
	<TopicRail variant="pills" topics={FUNNEL_TABS} {active} label="Deal funnel" />
	{#if rail && !watchRail.open}
		<div class="funnel-tabs__panel">
			<Button variant="link" size="compact" onclick={() => setWatchRail(true)}
				>Show Watchlist panel</Button
			>
		</div>
	{/if}
</div>

<style>
	.funnel-tabs {
		min-width: 0;
	}
	.funnel-tabs__panel {
		display: none;
	}
	@media (min-width: 1200px) {
		.funnel-tabs__panel {
			display: block;
			padding: var(--rt-space-3);
		}
	}
	@media (min-width: 1024px) {
		.funnel-tabs {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
		}
		.funnel-tabs > :global(.rt-topic-rail--pills) {
			flex-direction: column;
			align-items: stretch;
		}
		.funnel-tabs :global(.rt-topic-rail__pill) {
			height: 2.25rem;
			gap: var(--rt-space-1);
			padding-inline: var(--rt-space-1);
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
			margin-left: 0;
		}
	}
</style>

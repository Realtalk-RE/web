<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import { nextStep } from './steps.js';

	let { deals = [] } = $props();

	const IN_THE_WORKS = ['offer', 'escrow', 'prep'];
	const stageLabel = {
		watch: 'Watchlist',
		analyze: 'Analyze',
		offer: 'Offer',
		escrow: 'Escrow',
		prep: 'Prep'
	};

	let showRest = $state(false);

	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const working = $derived(deals.filter((d) => IN_THE_WORKS.includes(d.stage)));
	const rest = $derived(deals.filter((d) => !IN_THE_WORKS.includes(d.stage)));
	const shown = $derived(showRest ? [...working, ...rest] : working);

	function sub(deal) {
		if (!IN_THE_WORKS.includes(deal.stage)) return deal.sub;
		const next = nextStep(deal, deal.stage);
		return next ? `Next: ${next.title}` : 'All steps done';
	}
</script>

{#if deals.length}
	<section class="profile-deals" aria-label="Deals in the works">
		{#each shown as deal, i (deal.id)}
			<ListRow
				compact
				title={deal.title}
				sub={sub(deal)}
				amountSub={stageLabel[deal.stage] ?? ''}
				href={dealHref(deal)}
				divider={i < shown.length - 1}
			/>
		{/each}
		{#if rest.length}
			<div class="profile-deals__foot">
				<Button variant="ghost" size="compact" onclick={() => (showRest = !showRest)}>
					{#if showRest}Hide{:else if working.length}Show {rest.length} more{:else}Show your {rest.length}
						{rest.length === 1 ? 'deal' : 'deals'}{/if}
				</Button>
			</div>
		{/if}
	</section>
{/if}

<style>
	.profile-deals {
		display: flex;
		flex-direction: column;
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.profile-deals__foot {
		display: flex;
		justify-content: center;
		padding-top: var(--rt-space-2);
	}
</style>

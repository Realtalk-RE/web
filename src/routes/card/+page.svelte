<script>
	import { page } from '$app/state';
	import Seo from '#lib/Seo.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import { cardFromSearch, readCard } from '#lib/vault/dealCard.js';
	import { calculationHref } from '#lib/calculators/reviewDeal.js';
	import { withoutDeal } from '#lib/forums/dealEmbed.js';

	const calculation = $derived(cardFromSearch(page.url.searchParams));
	const card = $derived(calculation ? readCard(calculation) : null);
</script>

<Seo title={card?.address || 'Deal card'} noindex />

<PageSheet title="Deal card" intro="Someone shared this deal with you.">
	<div class="card-page">
		{#if calculation}
			<SharedDealCard {calculation} />
			<Button variant="primary" href={calculationHref(withoutDeal(calculation))}
				>Run these numbers yourself</Button
			>
		{:else}
			<p>This deal card link is missing its numbers.</p>
			<Button variant="primary" href="/analyze">Open the calculators</Button>
		{/if}
	</div>
</PageSheet>

<style>
	.card-page {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-5);
		width: 100%;
		padding-block: var(--rt-space-5);
	}
</style>

<script>
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { listDeals } from '#lib/vault/deals.js';
	import { shareFromDeal } from './model.js';

	let { open = $bindable(false), onpick } = $props();

	const deals = $derived(open ? listDeals() : []);

	function pick(deal) {
		open = false;
		onpick?.(shareFromDeal(deal));
	}
</script>

<Sheet bind:open placement="center" label="Share a deal">
	<div class="deal-picker">
		<SheetHeader title="Share a deal" onclose={() => (open = false)} />
		{#if deals.length}
			<p>They see the address, price and result. Your notes and contacts stay private.</p>
			<div>
				{#each deals as deal, i (deal.id)}
					{@const share = shareFromDeal(deal)}
					<ListRow
						title={share.title}
						sub={[share.sub, share.value].filter(Boolean).join(' · ')}
						divider={i < deals.length - 1}
						onclick={() => pick(deal)}
					/>
				{/each}
			</div>
		{:else}
			<EmptyState
				icon="home"
				title="No deals to share yet"
				note="Add a property to your Watchlist first."
			>
				{#snippet action()}<Button href="/track">Open Watchlist</Button>{/snippet}
			</EmptyState>
		{/if}
	</div>
</Sheet>

<style>
	.deal-picker {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5);
	}
	.deal-picker p {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>

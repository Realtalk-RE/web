<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import { listDeals } from '#lib/vault/deals.js';
	import { dealsToOffer } from './fromDeal.js';
	import { usd } from './numbers.js';
	import { ADD_NEW, IMPORT, LIST, addFromDeal } from './links.js';

	let { houses, importing = false } = $props();

	let deals = $state([]);
	onMount(() => (deals = listDeals()));
	const offered = $derived(dealsToOffer(deals, houses));

	const factsOf = ({ numbers }) =>
		[
			Number(numbers.price) && usd(Number(numbers.price)),
			Number(numbers.rent) && `${usd(Number(numbers.rent))}/mo rent`
		]
			.filter(Boolean)
			.join(' · ');
</script>

<DoorScreen
	title="Add a property"
	note="Bring in your whole portfolio, or add one property at a time."
>
	{#snippet top()}
		<Button variant="link" href={LIST}>‹ My doors</Button>
	{/snippet}

	<div class="add__way">
		<div>
			<b>Have your properties in a spreadsheet?</b>
			<p>Upload a CSV file. We’ll fill in every property and ask only for what’s missing.</p>
		</div>
		<Button href={IMPORT}>{importing ? 'Finish import' : 'Import portfolio'}</Button>
	</div>
	<div class="add__way">
		<div>
			<b>Adding one house?</b>
			<p>
				Type in the details. Only the address, value and price are required. Then tap it in My doors
				to create its deal card.
			</p>
		</div>
		<Button variant="outline" href={ADD_NEW}>Enter it myself</Button>
	</div>
	{#if offered.length}
		<div>
			<h3>Your deal cards in Watchlist</h3>
			<p>
				Bought a house you ran through the calculator? Pick its deal card and we’ll fill in what you
				already entered.
			</p>
		</div>
		<ul>
			{#each offered as deal (deal.id)}
				<li>
					<div>
						<b>{deal.title}</b>
						<p>{factsOf(deal)}</p>
					</div>
					<Button
						variant="outline"
						size="compact"
						href={addFromDeal(deal.id)}
						aria-label="I bought {deal.title}">I bought this</Button
					>
				</li>
			{/each}
		</ul>
	{/if}
</DoorScreen>

<style>
	.add__way,
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3) var(--rt-space-4);
	}
	.add__way {
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	.add__way > div,
	li > div {
		flex: 1 1 14rem;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	h3,
	p {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	h3,
	b {
		font-weight: var(--rt-weight-semibold);
	}
	p {
		color: var(--rt-ink-2);
	}
</style>

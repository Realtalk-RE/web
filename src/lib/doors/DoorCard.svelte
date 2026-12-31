<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import DealSnapshot from '#lib/vault/DealSnapshot.svelte';
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import { propertyTypes } from '#lib/properties/types.js';
	import { doorPath } from '#lib/portfolio/edit.js';
	import { cashIn, costsOf, isBlank, returnsOf, usd } from './numbers.js';
	import { editLink } from './links.js';
	import {
		billsInHoa,
		cardFromHouse,
		cardIsBehind,
		madeFromHouse,
		missingForCard
	} from './houseCard.js';

	let { house, editable = true, saving = false, oncard, onclose } = $props();

	let receiptOpen = $state(false);
	let problem = $state('');

	const mine = $derived(madeFromHouse(house?.card));
	const missing = $derived(house && editable && !house.card ? missingForCard(house) : []);
	const cardAction = $derived.by(() => {
		if (!house || !editable || missing.length) return '';
		if (!house.card) return 'Create a deal card';
		return cardIsBehind(house) ? 'Update deal card' : '';
	});

	const costs = $derived(house ? costsOf(house) : null);
	const facts = $derived.by(() => {
		if (!house) return null;
		const { onInvestment } = returnsOf(house);
		return {
			price: house.paid,
			roi: onInvestment === null ? undefined : onInvestment * 100,
			equity: house.put.down ?? undefined,
			capital: cashIn(house) || undefined,
			sqft: house.size.sqft,
			beds: house.size.beds,
			baths: house.size.baths
		};
	});
	const typeName = $derived(propertyTypes.find((t) => t.id === house?.type)?.name ?? 'Rental');
	const bought = $derived(
		house
			? [
					{ label: 'Purchase date', value: house.boughtOn, step: 'house' },
					{
						label: 'Closing costs credited back',
						value: isBlank(house.put.credit) ? '' : usd(house.put.credit),
						step: 'cash'
					},
					{
						label: 'Spent on rehab',
						value: isBlank(house.put.rehab) ? '' : usd(house.put.rehab),
						step: 'cash'
					}
				]
			: []
	);

	function close() {
		receiptOpen = false;
		problem = '';
		onclose();
	}

	async function makeCard() {
		problem = await oncard({ ...house, card: cardFromHouse(house) });
	}
</script>

<Sheet open={!!house} placement="center" label="Deal card" onclose={close}>
	{#if house}
		<div class="card">
			<SheetHeader title="Deal card" onclose={close} />
			{#if house.card}
				<SharedDealCard
					calculation={house.card}
					shareable={editable && mine}
					hideAddress
					bind:receiptOpen
				/>
				{#if mine}
					<p class="card__note">
						Uses what you paid and your costs today.
						{#if billsInHoa(house)}HOA includes your utilities and other bills.{/if}
						{#if editable}Shared links leave out the address.{/if}
					</p>
				{/if}
			{:else}
				<DealSnapshot
					address="{house.address}, {house.city}"
					image={house.image}
					emptyPhoto="No photo yet"
					strategy={typeName}
					{facts}
					receiptLabel={receiptOpen ? 'Hide receipt' : 'Show receipt'}
					onreceipt={() => (receiptOpen = !receiptOpen)}
				/>
				{#if receiptOpen}
					<dl class="card__rows">
						<div>
							<dt>Rent</dt>
							<dd>{house.rent === null ? 'Not entered' : usd(house.rent)}</dd>
						</div>
						{#each costs.lines as line, i (i)}
							<div>
								<dt>{line.label}</dt>
								<dd>{line.amount === null ? 'Not entered' : usd(-line.amount)}</dd>
							</div>
						{/each}
						<div class="card__total">
							<dt>Cash flow / mo</dt>
							<dd>{costs.cashFlow === null ? '–' : usd(costs.cashFlow)}</dd>
						</div>
					</dl>
				{/if}
			{/if}
			<div class="card__bought">
				<h3>When you bought it</h3>
				<dl class="card__rows">
					{#each bought as row (row.label)}
						<div>
							<dt>{row.label}</dt>
							<dd>
								{#if row.value}{row.value}{:else if editable}
									<a href={editLink(house.id, row.step)} aria-label="Add {row.label.toLowerCase()}">
										Add
									</a>
								{:else}–{/if}
							</dd>
						</div>
					{/each}
				</dl>
			</div>
			{#if missing.length}
				<div class="card__missing">
					<h3>Create a deal card</h3>
					<p>Add these first, so the card uses your real numbers.</p>
					<ul>
						{#each missing as item (item.label)}
							<li><a href={editLink(house.id, item.step)}>Add {item.label}</a></li>
						{/each}
					</ul>
				</div>
			{/if}
			{#if problem}<p class="card__note" role="alert">{problem}</p>{/if}
			<div class="card__actions">
				{#if cardAction}
					<Button disabled={saving} onclick={makeCard}>{cardAction}</Button>
				{/if}
				{#if editable}
					<Button variant={cardAction ? 'outline' : 'primary'} href={editLink(house.id)}>
						Edit property
					</Button>
				{/if}
				<Button variant="outline" href={doorPath(house.id)}>See full page</Button>
			</div>
		</div>
	{/if}
</Sheet>

<style>
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		padding: 0 var(--rt-space-4) var(--rt-space-5);
	}
	.card__bought,
	.card__missing,
	.card__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		width: 100%;
		max-width: 22rem;
		margin: 0;
	}
	h3,
	p,
	ul {
		margin: 0;
	}
	ul {
		padding: 0;
		list-style: none;
	}
	.card__missing p,
	.card__note {
		color: var(--rt-ink-2);
	}
	.card__note {
		max-width: 22rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: center;
	}
	h3 {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.card__rows div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	dt {
		color: var(--rt-ink-2);
	}
	dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.card__rows .card__total {
		padding-top: var(--rt-space-2);
		border-top: 1px solid var(--rt-line);
		font-weight: var(--rt-weight-semibold);
	}
	a {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
	}
	.card__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--rt-space-3);
	}
</style>

<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import HousePanel from './HousePanel.svelte';
	import { costsOf, debtOf, equityOf, signedUsd, toneOf, usd, usdOrDash } from './numbers.js';
	import { editLink, expensesLink } from './links.js';
	import SideScroll from './SideScroll.svelte';

	let { houses = [], editable = true, loading = false, onopen } = $props();

	const COLUMNS = [
		{ label: 'Property value' },
		{ label: 'Loan amount' },
		{ label: 'Equity', how: 'Value − loan', tint: true },
		{ label: 'Purchase price' },
		{ label: 'Interest rate' },
		{ label: 'Rent' },
		{ label: 'Expenses' },
		{ label: 'Cash flow', how: 'Rent − expenses', tint: true },
		{ label: 'Purchase date' },
		{ label: 'Lease renews' },
		{ label: 'Insurance renews' },
		{ label: 'PM renews' }
	];
	const LOADING_ROWS = 3;
	const CLOSE_AFTER_MS = 220;
	const GAP = 8;

	let frame = $state();
	let card = $state();
	let shown = $state(null);
	let spot = $state({ left: 0, top: 0, ready: false });
	let declined = $state([]);
	let closing = 0;
	let touched = false;

	const facts = $derived(
		houses.map((house) => {
			const costs = costsOf(house);
			const { tax, insurance } = house.costs;
			return {
				house,
				costs,
				debt: debtOf(house),
				equity: equityOf(house),
				noCosts: tax === null && insurance === null,
				rate: house.loans[0]?.rate ?? null
			};
		})
	);

	const flowStep = ({ house }) =>
		house.rent === null || house.costs.tax === null || house.costs.insurance === null
			? 'costs'
			: 'loan';
	const flowPrompt = ({ house }) =>
		house.rent === null
			? 'Add rent'
			: house.costs.tax === null || house.costs.insurance === null
				? 'Add costs'
				: 'Add payment';

	const stay = () => clearTimeout(closing);
	const leave = () => {
		stay();
		closing = setTimeout(close, CLOSE_AFTER_MS);
	};
	function close() {
		stay();
		shown = null;
	}

	async function show(kind, house, trigger, focusInside = false) {
		stay();
		const cell = trigger.closest('td');
		shown = { kind, house, cell };
		spot = { left: 0, top: 0, ready: false };
		await tick();
		if (!card || shown?.cell !== cell) return;
		place(cell);
		if (focusInside) card.querySelector('a, button')?.focus({ preventScroll: true });
	}

	function place(cell) {
		const page = frame.getBoundingClientRect();
		const box = cell.getBoundingClientRect();
		const { offsetWidth: width, offsetHeight: height } = card;
		let left;
		let top = Math.min(box.top - GAP, window.innerHeight - height - GAP);
		if (box.right + width + GAP <= page.right) left = box.right - GAP;
		else if (box.left - width >= page.left) left = box.left - width + GAP;
		else {
			left = Math.max(page.left + GAP, Math.min(box.left, page.right - width - GAP));
			top = box.bottom;
		}
		spot = { left: left - page.left, top: Math.max(GAP, top) - page.top, ready: true };
	}

	const hover = (kind, house) => ({
		onpointerenter: (event) =>
			event.pointerType === 'mouse' && show(kind, house, event.currentTarget),
		onpointerleave: (event) => event.pointerType === 'mouse' && leave()
	});

	const trigger = (kind, house) => ({
		onfocus: (event) =>
			event.currentTarget.matches(':focus-visible') && show(kind, house, event.currentTarget),
		onblur: leave,
		onpointerdown: (event) => (touched = event.pointerType !== 'mouse')
	});

	function press(event, kind, house) {
		show(kind, house, event.currentTarget, event.detail === 0);
	}

	function pressExpenses(event, house) {
		if (!touched && editable) return;
		event.preventDefault();
		touched = false;
		show('expenses', house, event.currentTarget);
	}

	function closeFromOutside(event) {
		if (shown && !card?.contains(event.target) && !shown.cell.contains(event.target)) close();
	}
</script>

<svelte:window
	onkeydown={(event) => event.key === 'Escape' && close()}
	onpointerdown={closeFromOutside}
/>

{#snippet prompt(house, text, step)}
	{#if editable}
		<a class="table__add" href={editLink(house.id, step)} aria-label="{text} for {house.address}">
			{text}
		</a>
	{:else}–{/if}
{/snippet}

<div class="table" bind:this={frame}>
	<SideScroll label="Your properties, scrolls left and right" onmove={close}>
		<table>
			<thead>
				<tr>
					<th scope="col" class="table__house">Property</th>
					{#each COLUMNS as column (column.label)}
						<th scope="col" class:table__tint={column.tint}>
							{column.label}
							{#if column.how}<small>{column.how}</small>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#if loading}
					{#each { length: LOADING_ROWS }, i (i)}
						<tr>
							<th scope="row" class="table__house">
								<span class="table__tile">
									<Skeleton width="6rem" />
									<Skeleton width="4rem" />
								</span>
							</th>
							{#each COLUMNS as column (column.label)}
								<td class:table__tint={column.tint}><Skeleton width="3rem" /></td>
							{/each}
						</tr>
					{/each}
				{/if}
				{#each loading ? [] : facts as fact (fact.house.id)}
					{@const { house, costs, debt, equity } = fact}
					<tr>
						<th scope="row" class="table__house">
							<Button
								variant="ghost"
								shape="squircle"
								aria-haspopup="dialog"
								aria-label="{house.address}, {house.city}. Open deal card"
								onclick={() => onopen(house)}
							>
								<span class="table__tile" class:table__tile--photo={house.image}>
									{#if house.image}<img src={house.image} alt="" />{/if}
									<span class="table__words">
										<b>{house.address}</b>
										<small>{house.city}</small>
									</span>
								</span>
							</Button>
						</th>
						<td>{usdOrDash(house.value || null)}</td>
						<td>
							{#if debt === null}{@render prompt(house, 'Add balance', 'loan')}{:else}{usd(
									debt
								)}{/if}
						</td>
						<td
							class="table__tint table__tone--{toneOf(equity) ?? 'plain'}"
							{...hover('returns', house)}
						>
							<Button
								variant="ghost"
								size="small"
								aria-label="Equity for {house.address}, {equity === null
									? 'not known yet'
									: usd(equity)}. Show returns"
								onclick={(event) => press(event, 'returns', house)}
								{...trigger('returns', house)}
							>
								{usdOrDash(equity)}
							</Button>
						</td>
						<td>{usdOrDash(house.paid || null)}</td>
						{#if house.loans.length}
							<td {...hover('loan', house)}>
								{#if fact.rate === null && editable}{@render prompt(
										house,
										'Add rate',
										'loan'
									)}{:else if fact.rate === null}–{:else}
									<Button
										variant="ghost"
										size="small"
										aria-label="Interest rate for {house.address}, {fact.rate}%. Show loan servicer"
										onclick={(event) => press(event, 'loan', house)}
										{...trigger('loan', house)}
									>
										{fact.rate}%
									</Button>
								{/if}
							</td>
						{:else}<td>No mortgage</td>{/if}
						<td>
							{#if house.rent === null}{@render prompt(house, 'Add rent', 'costs')}{:else}
								{usd(house.rent)}
							{/if}
						</td>
						{#if fact.noCosts}
							<td>{@render prompt(house, 'Add costs', 'costs')}</td>
						{:else}
							<td {...hover('expenses', house)}>
								<Button
									variant="ghost"
									size="small"
									href={editable ? expensesLink(house.id) : undefined}
									aria-label="Expenses for {house.address}, {usd(costs.total)}. {editable
										? 'Open to adjust'
										: 'Show each one'}"
									onclick={(event) => pressExpenses(event, house)}
									{...trigger('expenses', house)}
								>
									{usd(costs.total)}
								</Button>
							</td>
						{/if}
						<td class="table__tint table__tone--{toneOf(costs.cashFlow) ?? 'plain'}">
							{#if costs.cashFlow === null}
								{@render prompt(house, flowPrompt(fact), flowStep(fact))}
							{:else}{signedUsd(costs.cashFlow)}{/if}
						</td>
						<td>{house.boughtOn || '–'}</td>
						<td>{house.leaseEnds || '–'}</td>
						<td>{house.insuranceEnds || '–'}</td>
						{#if house.managedBy === 'company'}
							<td {...hover('manager', house)}>
								<Button
									variant="ghost"
									size="small"
									aria-label="PM agreement for {house.address} renews {house.managerEnds ||
										'on a date not entered'}. Show property manager"
									onclick={(event) => press(event, 'manager', house)}
									{...trigger('manager', house)}
								>
									{house.managerEnds || 'See PM'}
								</Button>
							</td>
						{:else}
							<td>
								{#if house.managedBy === 'me'}Self-managed{:else}
									{@render prompt(house, 'Add PM', 'dates')}
								{/if}
							</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</SideScroll>
	{#if shown}
		<div
			bind:this={card}
			class="table__card"
			class:table__card--ready={spot.ready}
			role="group"
			aria-label="More about {shown.house.address}"
			style:left="{spot.left}px"
			style:top="{spot.top}px"
			onpointerenter={stay}
			onpointerleave={(event) => event.pointerType === 'mouse' && leave()}
			onfocusin={stay}
			onfocusout={leave}
		>
			<HousePanel
				kind={shown.kind}
				house={shown.house}
				{editable}
				declined={declined.includes(shown.house.id)}
				ondecline={() => (declined = [...declined, shown.house.id])}
			/>
		</div>
	{/if}
</div>

<style>
	.table {
		position: relative;
		min-width: 0;
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: var(--rt-space-3) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
		font-weight: var(--rt-weight-regular);
	}
	thead th {
		min-width: 5.5rem;
		vertical-align: bottom;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	thead small {
		display: block;
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-weight-regular);
		color: var(--rt-ink-2);
		white-space: nowrap;
	}
	.table__house {
		position: sticky;
		z-index: var(--rt-z-raised);
		left: 0;
		min-width: 0;
		padding: var(--rt-space-2) var(--rt-space-3) var(--rt-space-2) var(--rt-gutter);
		background: var(--rt-paper);
		text-align: left;
	}
	.table__house :global(.rt-button) {
		display: block;
		width: 10rem;
		height: auto;
		padding: 0;
		white-space: normal;
		text-align: left;
	}
	.table__tile {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		box-sizing: border-box;
		width: 10rem;
		min-height: 5rem;
		overflow: hidden;
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-card);
		background: var(--rt-wash);
	}
	.table__tile img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.table__words {
		position: relative;
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
	}
	.table__words b {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.table__words small {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-regular);
		color: var(--rt-ink-2);
	}
	.table__tile--photo .table__words {
		color: var(--rt-on-cta);
	}
	.table__tile--photo .table__words small {
		color: inherit;
	}
	.table__tile--photo::before {
		content: '';
		position: absolute;
		z-index: var(--rt-z-raised);
		inset: 0;
		background: linear-gradient(transparent, color-mix(in srgb, black 75%, transparent));
	}
	.table__tile--photo .table__words {
		z-index: var(--rt-z-raised);
	}
	td :global(.rt-button) {
		height: auto;
		padding: 0;
		font-weight: inherit;
		color: inherit;
		text-decoration: underline;
		text-decoration-style: dotted;
		text-underline-offset: 0.25em;
	}
	.table__add {
		display: inline-block;
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.table__add:hover {
		text-decoration: underline;
	}
	.table__add:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.table__tint {
		background: color-mix(in srgb, var(--rt-blue) 8%, transparent);
	}
	td.table__tint {
		font-weight: var(--rt-weight-semibold);
	}
	.table__tone--up {
		color: var(--rt-up);
	}
	.table__tone--down {
		color: var(--rt-error);
	}
	.table__card {
		position: absolute;
		z-index: var(--rt-z-floating);
		visibility: hidden;
		box-sizing: border-box;
		width: 21rem;
		max-width: calc(100% - var(--rt-space-4));
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-card);
		background: var(--rt-paper);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			var(--rt-shadow-lift);
	}
	.table__card--ready {
		visibility: visible;
	}
	@media (max-width: 767px) {
		.table__house {
			padding-right: var(--rt-space-2);
		}
		.table__house :global(.rt-button),
		.table__tile {
			width: 7rem;
		}
	}
</style>

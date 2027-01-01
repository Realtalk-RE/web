<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import HousePanel from './HousePanel.svelte';
	import { homeImageOf, sortHoldings, totalsOf, trendPoints } from '#lib/portfolio/holdings.js';
	import {
		costsOf,
		debtOf,
		equityOf,
		signedUsd,
		toneOf,
		totalsFor,
		usd,
		usdOrDash
	} from './numbers.js';
	import { assetName, assetOf, assetShort } from './assets.js';
	import { ADD, editLink, expensesLink } from './links.js';
	import PropertyTable from './PropertyTable.svelte';
	import Spark from './Spark.svelte';

	let { houses = [], properties = [], editable = true, loading = false, onopen } = $props();

	const TREND = { key: 'trend', label: 'Past year', fixed: true, pinned: true };
	const COLUMNS = [
		{ key: 'use', label: 'Asset type', fixed: true, words: true },
		{ key: 'value', label: 'Property value' },
		{ key: 'debt', label: 'Loan amount' },
		{ key: 'equity', label: 'Equity', how: 'Value − loan', tint: true },
		{ key: 'paid', label: 'Purchase price' },
		{ key: 'rate', label: 'Interest rate' },
		{ key: 'rent', label: 'Rent' },
		{ key: 'expenses', label: 'Expenses' },
		{ key: 'cashFlow', label: 'Cash flow', how: 'Rent − expenses', tint: true },
		{ key: 'bought', label: 'Purchase date', fixed: true },
		{ key: 'lease', label: 'Lease renews', fixed: true },
		{ key: 'insurance', label: 'Insurance renews', fixed: true },
		{ key: 'manager', label: 'PM renews', fixed: true },
		TREND
	];
	const CLOSE_AFTER_MS = 220;
	const GAP = 8;

	let frame = $state();
	let card = $state();
	let shown = $state(null);
	let spot = $state({ left: 0, top: 0, ready: false });
	let declined = $state([]);
	let closing = 0;
	let touched = false;

	let sort = $state({ key: 'value', dir: 'desc' });

	const histories = $derived(new Map(properties.map((p) => [p.id, p.history])));
	const unsorted = $derived(
		houses.map((house) => {
			const costs = costsOf(house);
			const { tax, insurance } = house.costs;
			const debt = debtOf(house);
			const equity = equityOf(house);
			const noCosts = tax === null && insurance === null;
			const rate = house.loans[0]?.rate ?? null;
			return {
				id: house.id,
				title: house.address,
				sub: house.future ? 'Add your first property' : homeNote(house),
				image: house.image || homeImageOf(house.type),
				openLabel: house.future
					? `${house.address}. Add your first property`
					: `${house.address}, ${house.city}. Open deal card`,
				house,
				costs,
				debt,
				equity,
				noCosts,
				rate,
				trend: trendPoints(histories.get(house.id), Date.now()),
				metrics: {
					value: house.value || null,
					debt,
					equity,
					paid: house.paid || null,
					rate,
					rent: house.rent,
					expenses: noCosts ? null : costs.total,
					cashFlow: costs.cashFlow
				}
			};
		})
	);
	const facts = $derived(sortHoldings(unsorted, sort));
	const showTrend = $derived(loading || unsorted.some((fact) => fact.trend));
	const columns = $derived(showTrend ? COLUMNS : COLUMNS.filter((column) => column !== TREND));
	const sum = (key) => unsorted.reduce((total, fact) => total + (fact.metrics[key] ?? 0), 0);
	const totals = $derived.by(() => {
		const { value, debt, equity, cashFlow } = totalsFor(houses);
		return {
			value: usd(value),
			debt: usd(debt),
			equity: usd(equity),
			paid: usd(sum('paid')),
			rent: usd(sum('rent')),
			expenses: usd(sum('expenses')),
			cashFlow: signedUsd(cashFlow)
		};
	});
	const totalTones = $derived({
		equity: toneOf(totalsFor(houses).equity),
		cashFlow: toneOf(totalsFor(houses).cashFlow)
	});
	const totalTrend = $derived(totalsOf(properties).trend);
	const homeNote = (house) =>
		[house.city, house.units > 1 ? `${house.units} doors` : '1 door'].filter(Boolean).join(' · ');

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

{#snippet prompt(house, text, step, field = '')}
	{#if editable}
		<a
			class="table__add"
			href={house.future ? ADD : editLink(house.id, step, field)}
			aria-label="{text} for {house.address}"
		>
			{text}
		</a>
	{:else}–{/if}
{/snippet}

{#snippet cells(fact)}
	{@const { house, costs, debt, equity } = fact}
	{@const use = assetOf(house)}
	<td class="table__text">
		{#if !use}{@render prompt(house, 'Choose type', 'house', 'use')}{:else if editable}
			<Button
				variant="ghost"
				size="small"
				href={editLink(house.id, 'house', 'use')}
				aria-label="Asset type for {house.address}, {assetName(use)}. Change"
			>
				{assetShort(use)}
			</Button>
		{:else}{assetShort(use)}{/if}
	</td>
	<td>{usdOrDash(house.value || null)}</td>
	<td {...house.future ? {} : hover('loans', house)}>
		{#if debt === null}{@render prompt(house, 'Add balance', 'loan')}{:else}
			<Button
				variant="ghost"
				size="small"
				aria-label="Loans on {house.address}, {usd(debt)} owed. Show each loan"
				onclick={(event) => press(event, 'loans', house)}
				{...trigger('loans', house)}
			>
				{usd(debt)}
			</Button>
		{/if}
	</td>
	{#if house.future}<td class="table__tint">–</td>{:else}<td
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
		</td>{/if}
	<td>{usdOrDash(house.paid || null)}</td>
	{#if house.loans.length}
		<td {...house.future ? {} : hover('loan', house)}>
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
	{#if showTrend}
		<td class="table__pin">
			{#if fact.trend}<Spark
					points={fact.trend}
					label="{house.address} value, past year"
				/>{:else}–{/if}
		</td>
	{/if}
{/snippet}

{#snippet foot()}
	<tfoot>
		<tr>
			<th scope="row" class="table__house">Total</th>
			{#each columns as column (column.key)}
				<td
					class="table__tone--{(!loading && totalTones[column.key]) || 'plain'}"
					class:table__tint={column.tint}
					class:table__pin={column.pinned}
				>
					{#if loading}<Skeleton width="3rem" />{:else if column.key === 'trend'}
						{#if totalTrend}<Spark points={totalTrend} label="Total value, past year" />{/if}
					{:else}{totals[column.key] ?? ''}{/if}
				</td>
			{/each}
		</tr>
	</tfoot>
{/snippet}

<div class="frame" bind:this={frame}>
	<PropertyTable
		{columns}
		rows={facts}
		bind:sort
		{loading}
		dense
		{cells}
		{foot}
		onopen={(fact) => onopen(fact.house)}
		onmove={close}
	/>
	{#if shown}
		<div
			bind:this={card}
			class="frame__card"
			class:frame__card--ready={spot.ready}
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
	td {
		white-space: nowrap;
	}
	tfoot tr > * {
		border-top: 1px solid var(--rt-line);
	}
	.frame {
		position: relative;
		min-width: 0;
	}
	.frame__card {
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
	.frame__card--ready {
		visibility: visible;
	}
</style>

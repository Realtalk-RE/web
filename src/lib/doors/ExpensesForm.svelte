<script>
	import { tick, untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AskBox from './AskBox.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import {
		COSTS,
		PERCENT_COSTS,
		costsOf,
		isBlank,
		signedUsd,
		toneOf,
		usd,
		usdOrDash
	} from './numbers.js';
	import { fieldError } from './fields.js';
	import { amountOf } from './record.js';

	let { house, saving = false, problem = '', onsave, onleave } = $props();

	const PERIODS = { year: '/yr', month: '/mo' };
	const GROUPS = [
		{ title: 'Taxes and insurance', costs: COSTS.slice(0, 2) },
		{ title: 'Running the property', costs: COSTS.slice(2) }
	];
	const asText = (value) => (isBlank(value) ? '' : String(value));

	let costs = $state(
		untrack(() => Object.fromEntries(COSTS.map(({ key }) => [key, asText(house.costs[key])])))
	);
	let payments = $state(untrack(() => house.loans.map((loan) => asText(loan.payment))));
	let checked = $state(false);

	const specs = $derived({
		...Object.fromEntries(
			COSTS.map(({ key, label, unit }) => [
				key,
				unit === 'percent'
					? { label, kind: 'percent', ofRent: true, hint: 'Percent of rent' }
					: { label, kind: 'money', per: PERIODS[unit] }
			])
		),
		...Object.fromEntries(
			house.loans.map((loan, i) => [
				`payment${i}`,
				{
					label: [loan.kind, loan.servicer].filter(Boolean).join(' · '),
					kind: 'money',
					per: '/mo'
				}
			])
		)
	});
	const typed = $derived({
		...Object.fromEntries(payments.map((value, i) => [`payment${i}`, value])),
		...costs
	});
	const errors = $derived(
		Object.fromEntries(
			Object.entries(typed)
				.map(([key, value]) => [key, fieldError(specs[key], value)])
				.filter(([, message]) => message)
		)
	);
	const next = $derived({
		...house,
		costs: Object.fromEntries(
			COSTS.map(({ key }) => [
				key,
				amountOf(costs[key]) ?? (key === 'tax' || key === 'insurance' ? null : 0)
			])
		),
		loans: house.loans.map((loan, i) => ({ ...loan, payment: amountOf(payments[i]) }))
	});
	const result = $derived(costsOf(next));

	async function save() {
		checked = true;
		const [bad] = Object.keys(errors);
		if (!bad) return onsave($state.snapshot(next));
		await tick();
		document.getElementById(`door-${bad}`)?.focus();
	}

	const monthly = (key) =>
		PERCENT_COSTS.includes(key) || !amountOf(costs[key]) || specs[key].per !== '/yr'
			? ''
			: `${usd(amountOf(costs[key]) / 12)} a month`;
</script>

<DoorScreen title="Expenses" note="{house.address}, {house.city}" onsubmit={save}>
	{#snippet top()}
		<Button variant="link" onclick={onleave}>‹ My doors</Button>
	{/snippet}
	{#snippet side()}
		<aside class="expenses__result">
			<span>Cash flow / mo</span>
			<b class="expenses__flow expenses__flow--{toneOf(result.cashFlow) ?? 'plain'}">
				{result.cashFlow === null ? '–' : signedUsd(result.cashFlow)}
			</b>
			<div><span>Rent</span><span>{usdOrDash(house.rent)}</span></div>
			<div>
				<span>{result.known ? 'Expenses' : 'Expenses so far'}</span>
				<span>{usd(result.total)}</span>
			</div>
		</aside>
	{/snippet}
	{#snippet footer()}
		{#if problem}<p class="expenses__problem" role="alert">{problem}</p>{/if}
		<Button variant="tertiary" onclick={onleave}>Cancel</Button>
		<Button type="submit" disabled={saving}>Save expenses</Button>
	{/snippet}

	<div class="expenses__boxes">
		{#if payments.length}
			<h3>Loan payments</h3>
			{#each payments as payment, i (i)}
				<AskBox
					id="payment{i}"
					spec={specs[`payment${i}`]}
					value={payment}
					error={checked ? errors[`payment${i}`] : ''}
					onedit={(value) => (payments[i] = value)}
				/>
			{/each}
		{/if}
		{#each GROUPS as group (group.title)}
			<h3>{group.title}</h3>
			{#each group.costs as { key } (key)}
				<AskBox
					id={key}
					spec={specs[key]}
					value={costs[key]}
					rent={house.rent}
					hint={monthly(key)}
					error={checked ? errors[key] : ''}
					onedit={(value) => (costs[key] = value)}
				/>
			{/each}
		{/each}
	</div>
</DoorScreen>

<style>
	.expenses__boxes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--rt-space-4);
	}
	h3 {
		grid-column: 1 / -1;
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.expenses__result {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		font-variant-numeric: tabular-nums;
	}
	.expenses__result div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	.expenses__flow {
		font-size: var(--rt-h2-size);
		line-height: var(--rt-h2-line);
		font-weight: var(--rt-weight-semibold);
	}
	.expenses__flow--up {
		color: var(--rt-up);
	}
	.expenses__flow--down,
	.expenses__problem {
		color: var(--rt-error);
	}
	.expenses__problem {
		flex: 1 1 100%;
		margin: 0;
	}
	@media (max-width: 30rem) {
		.expenses__boxes {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>

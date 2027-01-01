<script>
	import Button from '#lib/components/Button/Button.svelte';
	import { featureOn } from '#lib/features.js';
	import {
		cashIn,
		costsOf,
		debtOf,
		monthlyCost,
		percent,
		returnsOf,
		signedUsd,
		spentOn,
		toneOf,
		usd
	} from './numbers.js';
	import { addLoanLink, consultLink, editLink, expensesLink } from './links.js';
	import { positionOf } from './record.js';

	let { kind, house, editable = true, declined = false, ondecline } = $props();

	const WHY = {
		equity:
			'A year of cash flow ÷ equity. Equity is the value today minus what you owe. A low number means a lot of your money is sitting in the house without bringing in much cash.',
		investment:
			'A year of cash flow ÷ the cash you put in: down payment, rehab and misc, minus any closing costs credited back. At 6%, every $100 you put in brings back $6 a year. It doesn’t count the house going up in value.'
	};
	const uid = $props.id();
	let explained = $state('');
	let interested = $state(false);

	const costs = $derived(costsOf(house));
	const returns = $derived(returnsOf(house));
	const manager = $derived(house.manager ?? {});
	const NOT_ENTERED = 'Not entered';

	const says = (rate, on) =>
		rate === 0
			? `This property is breaking even on ${on}.`
			: `This property is ${rate < 0 ? 'losing' : 'making'} you ${percent(Math.abs(rate))} a year on ${on}.`;

	const equityNote = $derived(
		returns.onEquity !== null
			? says(returns.onEquity, 'the equity it has')
			: returns.equity === null
				? 'Add the loan balance to see this.'
				: returns.cashFlow === null
					? 'Add the missing monthly numbers to see this.'
					: 'This property has no equity yet. It owes more than it’s worth.'
	);
	const investmentNote = $derived(
		returns.onInvestment !== null
			? says(returns.onInvestment, 'your initial investment')
			: returns.cashFlow === null
				? 'Add the missing monthly numbers to see this.'
				: spentOn(house) && !cashIn(house)
					? 'Your closing credit covered everything you put in.'
					: 'Add what you put in to see this.'
	);
	const asks = $derived(
		editable &&
			featureOn('consult') &&
			!declined &&
			(returns.onEquity !== null || returns.onInvestment !== null)
	);
	const share = (n) => (n === null ? '–' : percent(n));
</script>

{#snippet row(label, value, strong = false)}
	<div class="panel__row" class:panel__row--total={strong}>
		<span>{label}</span><span>{value}</span>
	</div>
{/snippet}

{#snippet rate(id, label, note, value)}
	<div class="panel__rate">
		<div class="panel__row">
			<span class="panel__label">
				{label}
				{#if WHY[id]}
					<span class="panel__why">
						<Button
							variant="tertiary"
							size="glyph"
							shape="circle"
							aria-label="What is {label.toLowerCase()}?"
							aria-expanded={explained === id}
							aria-controls="{uid}-{id}"
							onclick={() => (explained = explained === id ? '' : id)}
							onmouseenter={() => (explained = id)}
							onmouseleave={() => (explained = '')}>?</Button
						>
					</span>
				{/if}
			</span>
			<span class="panel__value panel__value--{toneOf(value) ?? 'plain'}">{share(value)}</span>
		</div>
		<p class="panel__note">{note}</p>
		{#if explained === id}
			<p class="panel__tip" id="{uid}-{id}" role="tooltip">{WHY[id]}</p>
		{/if}
	</div>
{/snippet}

<div class="panel">
	{#if kind === 'expenses'}
		<b class="panel__title">{house.address} · monthly expenses</b>
		{#each costs.lines as line, i (i)}
			{@render row(line.label, line.amount === null ? NOT_ENTERED : usd(line.amount))}
		{/each}
		{@render row(costs.known ? 'Total' : 'Total so far', usd(costs.total), true)}
		{#if editable}
			<a class="panel__link" href={expensesLink(house.id)}>Adjust these numbers ›</a>
		{/if}
	{:else if kind === 'returns'}
		<b class="panel__title">{house.address} · returns</b>
		{@render rate('equity', 'Return on equity', equityNote, returns.onEquity)}
		{@render rate(
			'investment',
			'Return on initial investment',
			investmentNote,
			returns.onInvestment
		)}
		{#if asks}
			<div class="panel__ask">
				<p aria-live="polite">
					{interested
						? 'Great. Would you like to schedule a consultation with a Real Talk professional?'
						: 'Are you interested in discussing ways to improve these numbers?'}
				</p>
				<div class="panel__buttons">
					{#if interested}
						<Button size="small" href={consultLink(house.id)}>Schedule a consultation</Button>
					{:else}
						<Button size="small" onclick={() => (interested = true)}>Yes</Button>
					{/if}
					<Button size="small" variant="tertiary" onclick={ondecline}>Not now</Button>
				</div>
			</div>
		{/if}
		{@render rate(
			'cap',
			'Cap rate',
			'A year of rent after costs, before loans ÷ value',
			returns.capRate
		)}
		<div class="panel__rate">
			<div class="panel__row">
				<span class="panel__label">Growth since purchase</span>
				<span class="panel__value panel__value--{toneOf(returns.growth) ?? 'plain'}">
					{returns.growth === null
						? '–'
						: `${signedUsd(returns.growth)} (${percent(returns.growth / house.paid)})`}
				</span>
			</div>
			<p class="panel__note">Value today − purchase price</p>
		</div>
	{:else if kind === 'loans'}
		<b class="panel__title">{house.address} · loans</b>
		{#each house.loans as loan, i (i)}
			<b class="panel__sub">{positionOf(i)} · {loan.kind}</b>
			{@render row('Balance', loan.balance === null ? NOT_ENTERED : usd(loan.balance))}
			{@render row('Rate', loan.rate === null ? NOT_ENTERED : `${loan.rate}%`)}
			{@render row('Payment', loan.payment === null ? NOT_ENTERED : `${usd(loan.payment)} / mo`)}
			{@render row('Servicer', loan.servicer || NOT_ENTERED)}
		{:else}
			<p class="panel__note">No loans on this property.</p>
		{/each}
		{#if house.loans.length > 1}
			{@render row('Total owed', debtOf(house) === null ? NOT_ENTERED : usd(debtOf(house)), true)}
		{/if}
		{#if editable}
			{#if house.loans.length}
				<a class="panel__link" href={addLoanLink(house.id)}>
					+ Add a {house.loans.length > 1 ? 'loan' : 'second loan'} or HELOC
				</a>
			{/if}
			<a class="panel__link" href={editLink(house.id, 'loan')}>
				{house.loans.length ? 'Edit these loans' : 'Add a loan'} ›
			</a>
		{/if}
	{:else if kind === 'loan'}
		<b class="panel__title">
			{house.address} · loan {house.loans.length > 1 ? 'servicers' : 'servicer'}
		</b>
		{#each house.loans as loan, i (i)}
			{#if house.loans.length > 1}<b class="panel__sub">{positionOf(i)} · {loan.kind}</b>{/if}
			{@render row('Servicer', loan.servicer || NOT_ENTERED)}
			{@render row('Rate', loan.rate === null ? NOT_ENTERED : `${loan.rate}%`)}
			{@render row('Payment', loan.payment === null ? NOT_ENTERED : `${usd(loan.payment)} / mo`)}
			{@render row('Balance', loan.balance === null ? NOT_ENTERED : usd(loan.balance))}
			{@render row('Loan type', loan.type || NOT_ENTERED)}
		{/each}
	{:else}
		<b class="panel__title">{manager.company || 'Property manager'}</b>
		{@render row('Name', manager.name || NOT_ENTERED)}
		<div class="panel__row">
			<span>Phone</span>
			{#if manager.phone}
				<a class="panel__link" href="tel:{manager.phone.replace(/[^\d+]/g, '')}">{manager.phone}</a>
			{:else}<span>{NOT_ENTERED}</span>{/if}
		</div>
		<div class="panel__row">
			<span>Email</span>
			{#if manager.email}
				<a class="panel__link" href="mailto:{manager.email}">{manager.email}</a>
			{:else}<span>{NOT_ENTERED}</span>{/if}
		</div>
		{@render row(
			'Percent of rent',
			`${house.costs.management}% (${usd(monthlyCost(house.costs.management, 'percent', house.rent ?? 0))} / mo)`
		)}
	{/if}
</div>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
		text-align: left;
		white-space: normal;
	}
	.panel__title {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.panel__sub {
		padding-top: var(--rt-space-2);
		font-weight: var(--rt-weight-semibold);
	}
	.panel__row {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		font-variant-numeric: tabular-nums;
	}
	.panel__row > :first-child {
		color: var(--rt-ink-2);
	}
	.panel__row > :last-child {
		text-align: right;
		overflow-wrap: anywhere;
	}
	.panel__row--total,
	.panel__row--total > :first-child {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.panel__row--total {
		padding-top: var(--rt-space-2);
		border-top: 1px solid var(--rt-line);
	}
	.panel__rate {
		position: relative;
	}
	.panel__row > .panel__label {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.panel__why {
		display: inline-flex;
		vertical-align: middle;
	}
	.panel__why :global(.rt-button) {
		width: 1rem;
		font-size: var(--rt-meta-size);
	}
	.panel__value {
		flex: none;
		font-weight: var(--rt-weight-semibold);
	}
	.panel__value--up {
		color: var(--rt-up);
	}
	.panel__value--down {
		color: var(--rt-error);
	}
	.panel__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.panel__tip {
		position: absolute;
		z-index: var(--rt-z-raised);
		top: 100%;
		left: 0;
		right: 0;
		margin: var(--rt-space-1) 0 0;
		padding: var(--rt-space-3);
		border-radius: var(--rt-radius-card);
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.panel__ask {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-3);
		border-radius: var(--rt-radius-card);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
	}
	.panel__ask p {
		margin: 0;
	}
	.panel__buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.panel__link {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.panel__link:hover {
		text-decoration: underline;
	}
	.panel__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

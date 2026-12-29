<script>
	import AskBox from '#lib/doors/AskBox.svelte';
	import { fieldError } from '#lib/doors/fields.js';
	import { totalsFor, usd } from '#lib/doors/numbers.js';
	import { amountOf } from '#lib/doors/record.js';
	import { debtsOf, highestRateFirst, monthFromNow, payOff, spanOf } from './payoff.js';

	let { houses } = $props();

	const EXTRA = { label: 'Extra you can add each month', kind: 'money', per: '/mo' };
	const MOST_EXTRA = 1_000_000;
	const REAL_DIFFERENCE = 500;

	let extra = $state('500');

	const debts = $derived(debtsOf(houses));
	const room = $derived(Math.max(0, totalsFor(houses).cashFlow));
	const problem = $derived(
		fieldError(EXTRA, extra) || (amountOf(extra) > MOST_EXTRA ? 'Enter a smaller amount.' : '')
	);
	const plan = $derived.by(() => {
		if (problem) return null;
		const added = amountOf(extra) ?? 0;
		return {
			roll: payOff(debts, added, true),
			today: payOff(debts, 0, false),
			rate: payOff(debts, added, true, highestRateFirst)
		};
	});
	const lines = $derived(
		plan ? [...plan.roll.order].sort((a, b) => (a.doneIn || Infinity) - (b.doneIn || Infinity)) : []
	);
	const difference = $derived(plan ? plan.roll.interest - plan.rate.interest : 0);
</script>

<div class="snow">
	<AskBox
		id="extra"
		spec={EXTRA}
		value={extra}
		error={problem}
		hint="Your houses bring in {usd(
			room
		)} a month after costs. You can use some of it, or start with $0."
		onedit={(value) => (extra = value)}
	/>
	{#if plan}
		<ol>
			{#each lines as line, i (i)}
				<li>
					<span>
						<b>{line.house.address}{line.house.loans.length > 1 ? ` · ${line.loan.kind}` : ''}</b>
						<small>
							{usd(line.start)} at {line.rate}%. Pay {usd(line.payment)}{line.added
								? ` + ${usd(line.added)} ${line.rolled ? 'rolled over' : 'extra'}`
								: ''}
						</small>
					</span>
					<span class="snow__when">
						<b>{line.doneIn ? monthFromNow(line.doneIn) : '–'}</b>
						<small>{line.doneIn ? 'paid off' : 'not paid off'}</small>
					</span>
				</li>
			{/each}
		</ol>
		{#if plan.roll.finished}
			<dl>
				<div>
					<dt>Every loan paid off in</dt>
					<dd>{spanOf(plan.roll.months)}</dd>
				</div>
				{#if plan.today.finished}
					<div>
						<dt>With today’s payments only</dt>
						<dd>{spanOf(plan.today.months)}</dd>
					</div>
					<div>
						<dt>Interest saved</dt>
						<dd>{usd(plan.today.interest - plan.roll.interest)}</dd>
					</div>
				{/if}
			</dl>
			<p>
				{difference > REAL_DIFFERENCE
					? `Paying the highest rate first instead would save about ${usd(difference)} more in interest. The snowball gets you a first win sooner.`
					: 'Paying the highest rate first would cost about the same here, so you get the quick wins without giving anything up.'}
			</p>
		{:else}
			<p>At this pace, at least one loan doesn’t get paid off. Try adding more each month.</p>
		{/if}
	{/if}
</div>

<style>
	.snow {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-read);
	}
	ol,
	dl,
	dd,
	p {
		margin: 0;
	}
	ol {
		padding: 0;
		list-style: none;
	}
	li,
	dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	b,
	dd {
		font-weight: var(--rt-weight-semibold);
	}
	small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	small,
	dt,
	p {
		color: var(--rt-ink-2);
	}
	.snow__when {
		flex: none;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
</style>

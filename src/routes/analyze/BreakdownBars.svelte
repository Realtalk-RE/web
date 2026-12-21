<script>
	import { money } from '#lib/components/Calculator/cashFlow.js';

	let {
		bars = [],
		units = [],
		label = 'Where the money goes',
		mode = 'rent',
		facts = null
	} = $props();

	const DEAL = {
		flip: { gain: 'Profit', loss: 'Money lost' },
		brrrr: { gain: 'Cash back', loss: 'Left in the deal' }
	};
	const deal = $derived(DEAL[mode] ?? null);
	const leadBar = $derived(bars.find((bar) => bar.kind === 'income'));
	const costBars = $derived(bars.filter((bar) => bar.kind === 'debt' || bar.kind === 'cost'));
	const amountOf = (name) =>
		costBars.filter((bar) => bar.label === name).reduce((sum, bar) => sum + bar.amount, 0);
	const dealLead = $derived(leadBar?.amount ?? 0);
	const dealBuy = $derived(amountOf('Purchase'));
	const dealRehab = $derived(amountOf('Rehab'));
	const dealFees = $derived(
		costBars.reduce((sum, bar) => sum + bar.amount, 0) - dealBuy - dealRehab
	);
	const dealLeft = $derived(dealLead - dealBuy - dealRehab - dealFees);
	const dealScale = $derived(Math.max(dealLead, dealBuy + dealRehab + dealFees) || 1);
	const dealWidth = (amount) => `${(Math.max(amount, 0) / dealScale) * 100}%`;
	const dealPercent = (amount) =>
		dealLead > 0 ? `${((amount / dealLead) * 100).toFixed(1)}%` : '';
	const dealParts = $derived(
		[
			{ key: 'buy', label: 'Purchase', amount: dealBuy },
			{ key: 'rehab', label: 'Rehab', amount: dealRehab },
			{ key: 'fees', label: 'Fees and holding', amount: dealFees },
			dealLeft >= 0
				? { key: 'flow', label: deal?.gain, amount: dealLeft }
				: {
						key: 'lost',
						label: deal?.loss,
						amount: -dealLeft,
						text: `−${money(-dealLeft)}`,
						short: true
					}
		].filter((part) => part.amount > 0)
	);

	const GROUPS = {
		Mortgage: ['debt', 'Mortgage'],
		'Loan payments': ['debt', 'Mortgage'],
		'Property tax': ['other', 'Taxes and insurance'],
		Insurance: ['other', 'Taxes and insurance'],
		Expenses: ['other', 'Expenses'],
		HOA: ['hoa', 'HOA'],
		Vacancy: ['reserve', 'Reserves'],
		Repairs: ['reserve', 'Reserves'],
		CapEx: ['reserve', 'Reserves'],
		Management: ['manage', 'Management'],
		Manager: ['manage', 'Management']
	};
	const PLANS = {
		'house-hack': { per: '/mo', gain: 'You get paid', loss: 'You pay to live there' },
		dscr: { per: '/mo', gain: 'Left after the payment', loss: 'Short each month' },
		'short-term': { per: '/mo', gain: 'Cash flow', loss: 'Money lost' },
		'mid-term': { per: '/mo', gain: 'Cash flow', loss: 'Money lost' },
		'section-8-cash-flow': { per: '/mo', gain: 'Cash flow', loss: 'Money lost' }
	};
	const LEVEL = 1.25;
	const plan = $derived(PLANS[mode] ?? null);
	const groups = $derived.by(() => {
		const out = [];
		for (const bar of costBars) {
			const [key, name] = GROUPS[bar.label] ?? ['other', bar.label];
			const found = out.find((g) => g.label === name);
			if (found) found.amount += bar.amount;
			else out.push({ key, label: name, amount: bar.amount });
		}
		const order = ['debt', 'other', 'hoa', 'reserve', 'manage'];
		return out.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
	});
	const planLead = $derived(leadBar?.amount ?? 0);
	const planCosts = $derived(groups.reduce((sum, g) => sum + g.amount, 0));
	const planLeft = $derived(planLead - planCosts);
	const planScale = $derived(Math.max(planLead, planCosts) || 1);
	const planParts = $derived(
		[
			...groups,
			planLeft >= 0
				? { key: 'flow', label: plan?.gain, amount: planLeft }
				: {
						key: 'lost',
						label: plan?.loss,
						amount: -planLeft,
						text: `−${money(-planLeft)}`,
						short: true
					}
		].filter((part) => part.amount > 0)
	);
	const planSub = $derived.by(() => {
		if (mode === 'short-term' && facts?.nightly)
			return `${money(facts.nightly)} a night × ${Math.round(facts.occ)}% booked, about ${Math.round((365 / 12) * (facts.occ / 100))} nights a month`;
		if (mode === 'mid-term') return 'Furnished stays of 1 to 6 months';
		if (mode === 'section-8-cash-flow' && facts?.fmr)
			return `Fair market rent ${money(facts.fmr)} × ${Math.round(facts.ps > 2 ? facts.ps : facts.ps * 100)}% payment standard${facts.ua ? ` − ${money(facts.ua)} utility allowance` : ''}`;
		if (mode === 'house-hack') return 'You live in one unit and rent the rest';
		return '';
	});
	const coverage = $derived(
		mode === 'dscr' && facts?.ratio > 0 ? { ratio: facts.ratio, payment: facts.payment } : null
	);
	const coverageAt = (ratio) => `${(Math.min(ratio, 2) / 2) * 100}%`;
	const planNotes = $derived.by(() => {
		const list = [];
		if (mode === 'house-hack' && planCosts > 0)
			list.push(`Without the other units, living there would cost ${money(planCosts)} a month.`);
		if (coverage) {
			const need = coverage.payment * LEVEL;
			list.push(
				coverage.ratio >= LEVEL
					? `Rent could drop to ${money(need)} a month and still qualify.`
					: `Rent needs to reach ${money(need)} a month to qualify.`
			);
		}
		if ((mode === 'short-term' || mode === 'mid-term') && facts?.furnish > 0)
			list.push(`Furnishing costs ${money(facts.furnish)} one time, before the first guest.`);
		if (mode === 'section-8-cash-flow' && facts?.marketRent > 0)
			list.push(
				`${money(Math.abs(facts.edge))} a month ${facts.edge >= 0 ? 'more' : 'less'} than renting at market for ${money(facts.marketRent)}.`
			);
		return list;
	});

	const sumOf = (...kinds) =>
		bars.filter((bar) => kinds.includes(bar.kind)).reduce((sum, bar) => sum + bar.amount, 0);
	const income = $derived(sumOf('income'));
	const debt = $derived(sumOf('debt'));
	const other = $derived(sumOf('cost'));
	const flow = $derived(income - debt - other);
	const scale = $derived(Math.max(income, debt + other) || 1);
	const width = (amount) => `${(Math.max(amount, 0) / scale) * 100}%`;
	const percent = (amount) => (income > 0 ? `${((amount / income) * 100).toFixed(1)}%` : '');
	const wide = (amount) => amount / scale >= 0.09;
	const incomeLabel = $derived(bars.find((bar) => bar.kind === 'income')?.label ?? 'Rent');
	const sources = $derived(units.length > 1 ? units : [{ label: incomeLabel, amount: income }]);
	const lost = $derived(Math.max(-flow, 0));
	const debtPaid = $derived(lost ? Math.min(debt, income) : debt);
	const otherPaid = $derived(lost ? Math.min(other, Math.max(income - debt, 0)) : other);
	const parts = $derived(
		[
			{ key: 'debt', amount: debtPaid },
			{ key: 'other', amount: otherPaid },
			{ key: 'flow', amount: flow },
			{ key: 'lost', amount: lost, text: `−${money(lost)}` }
		].filter((part) => part.amount > 0)
	);
	const legend = $derived([
		{ key: 'debt', label: 'Debt service', text: money(debt) },
		{ key: 'other', label: 'Other expenses', text: money(other) },
		lost
			? { key: 'lost', label: 'Money lost', text: `−${money(lost)}`, short: true }
			: { key: 'flow', label: 'Cash flow', text: money(flow) }
	]);
</script>

{#if deal}
	<div class="stack">
		<p class="stack__income">
			<span class="stack__income-label">{leadBar?.label}</span>
			<b>{money(dealLead)}</b>
		</p>
		<div class="stack__rows" role="img" aria-label={label}>
			<div class="stack__bar">
				{#each dealParts as part, i (part.key)}
					<span
						class="stack__segment stack__segment--{part.key}"
						style:width={dealWidth(part.amount)}
						style:--i={i + 1}
						>{#if part.amount / dealScale >= 0.09}{part.text ?? dealPercent(part.amount)}{/if}</span
					>
				{/each}
			</div>
		</div>
		<dl class="stack__legend">
			{#each dealParts as part (part.key)}
				<div class="stack__item">
					<span class="stack__dot stack__segment--{part.key}" aria-hidden="true"></span>
					<dt>{part.label}</dt>
					<dd class:stack__short={part.short}>{part.text ?? money(part.amount)}</dd>
				</div>
			{/each}
		</dl>
	</div>
{:else if plan}
	<div class="stack">
		<p class="stack__income">
			<span class="stack__income-label">{leadBar?.label}</span>
			<b>{money(planLead)}<span class="stack__per">{plan.per}</span></b>
			{#if planSub}<span class="stack__sources">{planSub}</span>{/if}
		</p>
		{#if coverage}
			<div
				class="stack__gauge"
				role="img"
				aria-label="Rent covers the payment {coverage.ratio.toFixed(
					2
				)} times. Lenders want {LEVEL} times."
			>
				<div class="stack__gauge-track">
					<span
						class="stack__gauge-fill"
						class:stack__gauge-fill--low={coverage.ratio < LEVEL}
						style:width={coverageAt(coverage.ratio)}
					></span>
					<span class="stack__gauge-line" style:left={coverageAt(LEVEL)}></span>
				</div>
				<p class="stack__gauge-text">
					<b class:stack__short={coverage.ratio < LEVEL}>{coverage.ratio.toFixed(2)}×</b>
					Rent covers the payment of {money(coverage.payment)}. Lenders want {LEVEL}× or more.
				</p>
			</div>
		{/if}
		<div class="stack__rows" role="img" aria-label={label}>
			<div class="stack__bar">
				{#each planParts as part, i (part.key)}
					<span
						class="stack__segment stack__segment--{part.key}"
						style:width={`${(part.amount / planScale) * 100}%`}
						style:--i={i + 1}
						>{#if part.amount / planScale >= 0.09}{part.text ??
								`${((part.amount / (planLead || 1)) * 100).toFixed(1)}%`}{/if}</span
					>
				{/each}
			</div>
		</div>
		<dl class="stack__legend">
			{#each planParts as part (part.key)}
				<div class="stack__item">
					<span class="stack__dot stack__segment--{part.key}" aria-hidden="true"></span>
					<dt>{part.label}</dt>
					<dd class:stack__short={part.short}>{part.text ?? money(part.amount)}</dd>
				</div>
			{/each}
		</dl>
		{#if planNotes.length}
			<ul class="stack__notes">
				{#each planNotes as note (note)}<li>{note}</li>{/each}
			</ul>
		{/if}
	</div>
{:else}
	<div class="stack">
		<p class="stack__income">
			<span class="stack__income-label">Income</span>
			<b>{money(income)}<span class="stack__per">/mo</span></b>
			{#if sources.length > 1}
				<span class="stack__sources">
					{#each sources as source, i (source.label)}{i ? ' + ' : ''}{source.label}
						{money(source.amount)}{/each}
				</span>
			{/if}
		</p>
		<div class="stack__rows" role="img" aria-label={label}>
			<div class="stack__bar">
				{#each parts as part, i (part.key)}
					<span
						class="stack__segment stack__segment--{part.key}"
						style:width={width(part.amount)}
						style:--i={i + 1}
						>{#if wide(part.amount)}{part.text ?? percent(part.amount)}{/if}</span
					>
				{/each}
			</div>
		</div>

		<dl class="stack__legend">
			{#each legend as item (item.key)}
				<div class="stack__item">
					<span class="stack__dot stack__segment--{item.key}" aria-hidden="true"></span>
					<dt>{item.label}</dt>
					<dd class:stack__short={item.short}>{item.text}</dd>
				</div>
			{/each}
		</dl>
	</div>
{/if}

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-variant-numeric: tabular-nums;
	}
	.stack__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.stack__bar {
		display: flex;
		gap: var(--rt-space-1);
		height: var(--rt-space-7);
	}
	.stack__segment {
		display: grid;
		place-items: center;
		flex: none;
		min-width: var(--rt-space-2);
		overflow: hidden;
		border-radius: var(--rt-space-2);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		white-space: nowrap;
		transform-origin: left;
	}
	.stack__segment:first-child {
		border-start-start-radius: var(--rt-space-4);
		border-end-start-radius: var(--rt-space-4);
	}
	.stack__segment:last-child {
		border-start-end-radius: var(--rt-space-4);
		border-end-end-radius: var(--rt-space-4);
	}
	.stack__income {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--rt-space-1) var(--rt-space-3);
		margin: 0;
	}
	.stack__income-label {
		color: var(--rt-ink-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.stack__income b {
		color: color-mix(
			in oklch,
			color-mix(in oklch, var(--rt-blue) 70%, var(--rt-up)) 85%,
			var(--rt-ink)
		);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.stack__per {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
	}
	.stack__sources {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
	}
	.stack__segment--debt {
		background: var(--rt-error);
	}
	.stack__segment--other {
		background: var(--rt-gold-3);
	}
	.stack__segment--flow {
		background: var(--rt-up);
	}
	.stack__segment--reserve {
		background: color-mix(in oklch, var(--rt-gold-3) 55%, var(--rt-ink));
	}
	.stack__segment--hoa {
		background: color-mix(in oklch, var(--rt-gold-3) 45%, var(--rt-paper));
	}
	.stack__segment--manage {
		background: color-mix(in oklch, var(--rt-ink) 40%, var(--rt-paper));
	}
	.stack__gauge {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.stack__gauge-track {
		position: relative;
		height: var(--rt-space-3);
		border-radius: var(--rt-space-2);
		background: var(--rt-line);
	}
	.stack__gauge-fill {
		position: absolute;
		inset: 0 auto 0 0;
		border-radius: var(--rt-space-2);
		background: var(--rt-up);
	}
	.stack__gauge-fill--low {
		background: var(--rt-error);
	}
	.stack__gauge-line {
		position: absolute;
		top: calc(var(--rt-space-1) * -1);
		bottom: calc(var(--rt-space-1) * -1);
		width: var(--rt-space-1);
		translate: -50% 0;
		border-radius: var(--rt-space-1);
		background: var(--rt-ink);
	}
	.stack__gauge-text {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.stack__gauge-text b {
		color: var(--rt-up);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.stack__gauge-text b.stack__short {
		color: var(--rt-error);
	}
	.stack__notes {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.stack__segment--buy {
		background: var(--rt-error);
	}
	.stack__segment--rehab {
		background: var(--rt-gold-3);
	}
	.stack__segment--fees {
		background: color-mix(in oklch, var(--rt-ink) 40%, var(--rt-paper));
	}
	.stack__segment--lost {
		background: repeating-linear-gradient(
			-45deg,
			var(--rt-error) 0 var(--rt-space-2),
			color-mix(in oklch, var(--rt-error) 70%, var(--rt-ink)) var(--rt-space-2) var(--rt-space-4)
		);
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}
	.stack__legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2) var(--rt-space-5);
		margin: 0;
	}
	.stack__item {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		white-space: nowrap;
	}
	.stack__dot {
		width: var(--rt-space-3);
		height: var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
	}
	.stack__item dt {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.stack__item dd {
		margin: 0;
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.stack__item dd.stack__short {
		color: var(--rt-error);
	}
	@media (prefers-reduced-motion: no-preference) {
		.stack__segment {
			animation: stack-grow var(--rt-motion-slow) var(--rt-motion-ease) both;
			animation-delay: calc(var(--i) * 80ms);
		}
	}
	@keyframes stack-grow {
		from {
			transform: scaleX(0);
			opacity: 0;
		}
	}
</style>

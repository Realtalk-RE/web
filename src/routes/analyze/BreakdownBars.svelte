<script>
	import { lowerLabel } from './lowerLabel.js';
	import { money } from '#lib/components/Calculator/cashFlow.js';

	let { bars = [], label = 'Where the money goes' } = $props();

	const MONTHLY_INCOME = new Set(['Rent', 'Bookings']);
	const income = $derived(bars.find((bar) => bar.kind === 'income'));
	const caption = $derived(
		MONTHLY_INCOME.has(income?.label) ? `Total monthly ${lowerLabel(income.label)}` : income?.label
	);
	const sumOf = (kind) =>
		bars.filter((bar) => bar.kind === kind).reduce((sum, bar) => sum + bar.amount, 0);
	const parts = $derived(
		[
			{ label: 'Debt service', amount: sumOf('debt'), kind: 'debt', tone: 'debt' },
			{ label: 'Costs + Reserves', amount: sumOf('cost'), kind: 'cost', tone: 'cost' },
			...bars
				.filter((bar) => bar.kind === 'profit' || bar.kind === 'loss')
				.map((bar) => ({ ...bar, tone: bar.kind }))
		].filter((part) => part.amount > 0)
	);
	const stacked = $derived(parts.filter((part) => part.kind !== 'loss' && part.amount > 0));
	const total = $derived(stacked.reduce((sum, part) => sum + part.amount, 0) || 1);
	const share = (amount) => (amount / (income?.amount || total)) * 100;
	const percent = (amount) => `${share(amount).toFixed(1)}%`;
</script>

<div class="stack" role="img" aria-label={label}>
	{#if income}
		<div class="stack__head">
			<span class="stack__caption">{caption}</span>
			<span class="stack__total">{money(income.amount)}</span>
		</div>
	{/if}

	<div class="stack__bar">
		{#each stacked as part, i (part.label)}
			<span
				class="stack__segment stack__segment--{part.tone}"
				style:flex-grow={part.amount}
				style:--i={i}
			>
				{#if share(part.amount) >= 9}{percent(part.amount)}{/if}
			</span>
		{/each}
	</div>

	<dl class="stack__legend">
		{#each parts as part (part.label)}
			<div class="stack__item">
				<span class="stack__dot stack__segment--{part.tone}" aria-hidden="true"></span>
				<dt>{part.label}</dt>
				<dd>{part.kind === 'loss' ? '−' : ''}{money(part.amount)}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-variant-numeric: tabular-nums;
	}
	.stack__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.stack__caption {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.stack__total {
		color: var(--rt-ink);
		font-size: var(--rt-title-size, var(--rt-body-size));
		line-height: var(--rt-title-line, var(--rt-body-line));
		font-weight: 600;
	}
	.stack__bar {
		display: flex;
		gap: var(--rt-space-1);
		height: var(--rt-space-8);
	}
	.stack__segment {
		display: grid;
		place-items: center;
		flex-basis: 0;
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
	.stack__segment--debt {
		background: var(--rt-cta);
	}
	.stack__segment--cost {
		background: var(--rt-error);
	}
	.stack__segment--profit {
		background: var(--rt-up);
	}
	.stack__segment--loss {
		background: var(--rt-error);
	}
	.stack__legend {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: var(--rt-space-3) var(--rt-space-4);
		margin: 0;
	}
	.stack__item {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		column-gap: var(--rt-space-2);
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
		grid-column: 2;
		margin: 0;
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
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

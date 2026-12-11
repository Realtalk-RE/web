<script>
	import { cashFlowRows, money } from '#lib/components/Calculator/cashFlow.js';

	let { result } = $props();

	const rows = $derived(cashFlowRows(result));
	const bars = $derived([
		{ label: 'Rent', amount: result.rent, kind: 'income' },
		...rows
			.filter((row) => !row.lead)
			.map((row) => ({
				label: row.label.replace('Repairs and vacancy', 'Repairs'),
				amount: row.amount,
				kind: 'cost'
			})),
		{
			label: 'Profit',
			amount: Math.abs(result.cashFlow),
			kind: result.cashFlow >= 0 ? 'profit' : 'loss'
		}
	]);
	const peak = $derived(Math.max(...bars.map((bar) => bar.amount), 1));
</script>

<div class="bars" role="img" aria-label="Where each month of rent goes">
	{#each bars as bar, i (bar.label)}
		<div class="bars__row" style:--i={i}>
			<span class="bars__label">{bar.label}</span>
			<span class="bars__value">{bar.kind === 'loss' ? '−' : ''}{money(bar.amount)}</span>
			<span class="bars__track">
				<span
					class="bars__bar bars__bar--{bar.kind}"
					style:width="{Math.max((bar.amount / peak) * 100, 2)}%"
				></span>
			</span>
		</div>
	{/each}
</div>

<style>
	.bars {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin-top: var(--rt-space-5);
		font-variant-numeric: tabular-nums;
	}
	.bars__row {
		display: grid;
		grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.bars__value,
	.bars__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: left;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.bars__value {
		grid-column: 3;
		grid-row: 1;
		font-weight: 600;
		color: var(--rt-ink);
		text-align: right;
	}
	.bars__label {
		color: var(--rt-ink-2);
	}
	.bars__track {
		position: relative;
		grid-column: 2;
		grid-row: 1;
		height: var(--rt-space-4);
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.bars__bar {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		transform-origin: left;
		transition: width 520ms cubic-bezier(0.22, 1.1, 0.36, 1);
	}
	.bars__bar--income {
		background: var(--rt-cta);
	}
	.bars__bar--cost {
		background: color-mix(in srgb, var(--rt-ink) 22%, transparent);
	}
	.bars__bar--profit {
		background: var(--rt-up);
	}
	.bars__bar--loss {
		background: var(--rt-error);
	}
	@media (prefers-reduced-motion: no-preference) {
		.bars__value,
		.bars__label {
			animation: bars-fade 480ms ease-out both;
			animation-delay: calc(var(--i) * 80ms + 120ms);
		}
		.bars__bar {
			animation: bars-grow 560ms cubic-bezier(0.22, 1.1, 0.36, 1) both;
			animation-delay: calc(var(--i) * 80ms);
		}
	}
	@keyframes bars-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes bars-grow {
		from {
			transform: scaleX(0);
		}
	}
</style>

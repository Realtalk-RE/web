<script>
	import { cashFlowRows, money } from '#lib/components/Calculator/cashFlow.js';

	let { result } = $props();

	const rows = $derived(cashFlowRows(result));
	const costs = $derived(rows.filter((row) => !row.lead));
	const stack = $derived.by(() => {
		let used = 0;
		const parts = [];
		for (const cost of costs) {
			const inside = Math.max(Math.min(cost.amount, result.rent - used), 0);
			if (inside > 0) parts.push({ label: cost.label, amount: inside, kind: 'cost' });
			const over = cost.amount - inside;
			if (over > 0) parts.push({ label: `${cost.label} over rent`, amount: over, kind: 'loss' });
			used += cost.amount;
		}
		if (result.cashFlow > 0)
			parts.push({ label: 'Profit', amount: result.cashFlow, kind: 'profit' });
		return parts;
	});
	const bars = $derived([
		...costs.map((row) => ({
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
	const stackTotal = $derived(stack.reduce((sum, part) => sum + part.amount, 0));
	const peak = $derived(Math.max(stackTotal, result.rent, ...bars.map((bar) => bar.amount), 1));
</script>

<div class="bars" role="img" aria-label="Where each month of rent goes">
	<div class="bars__col bars__col--stack" style:--i={0}>
		<span class="bars__value">{money(result.rent)}</span>
		<span class="bars__track">
			<span class="bars__stack" style:height="{(stackTotal / peak) * 100}%">
				{#each [...stack].reverse() as part (part.label)}
					<span
						class="bars__bar bars__bar--{part.kind}"
						style:flex-grow={part.amount}
					></span>
				{/each}
			</span>
		</span>
		<span class="bars__label">Rent</span>
	</div>
	{#each bars as bar, i (bar.label)}
		<div class="bars__col" style:--i={i + 1}>
			<span class="bars__value">{bar.kind === 'loss' ? '−' : ''}{money(bar.amount)}</span>
			<span class="bars__track">
				<span
					class="bars__bar bars__single bars__bar--{bar.kind}"
					style:height="{Math.max((bar.amount / peak) * 100, 2)}%"
				></span>
			</span>
			<span class="bars__label">{bar.label}</span>
		</div>
	{/each}
</div>

<style>
	.bars {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: var(--rt-space-3);
		height: 17rem;
		margin-top: var(--rt-space-5);
		font-variant-numeric: tabular-nums;
		position: relative;
		isolation: isolate;
	}
	.bars::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		background-image: radial-gradient(
			circle at center,
			color-mix(in srgb, var(--rt-ink) 22%, transparent) 1px,
			transparent 1.5px
		);
		background-size: 14px 14px;
		mask-image: radial-gradient(ellipse at center, #000 0%, transparent 100%);
	}
	.bars__col {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.bars__value,
	.bars__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.bars__value {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.bars__label {
		color: var(--rt-ink-2);
	}
	.bars__track {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.bars__stack {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		border-radius: var(--rt-radius-squircle-12) var(--rt-radius-squircle-12) 0 0;
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
		transition: height 520ms cubic-bezier(0.22, 1.1, 0.36, 1);
	}
	.bars__stack .bars__bar {
		position: static;
		border-radius: 0;
		min-height: 2px;
	}
	.bars__single {
		position: absolute;
		inset: auto 0 0;
	}
	.bars__bar {
		display: block;
		border-radius: var(--rt-radius-squircle-12) var(--rt-radius-squircle-12) 0 0;
		corner-shape: var(--rt-corner-shape);
		transform-origin: bottom;
		transition: height 520ms cubic-bezier(0.22, 1.1, 0.36, 1);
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
			animation-delay: calc(var(--i) * 140ms + 200ms);
		}
		.bars__bar {
			animation: bars-rise 720ms cubic-bezier(0.22, 1.1, 0.36, 1) both;
			animation-delay: calc(var(--i) * 140ms);
		}
	}
	@keyframes bars-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes bars-rise {
		from {
			transform: scaleY(0);
		}
	}
</style>

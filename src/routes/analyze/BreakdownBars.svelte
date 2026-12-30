<script>
	import { onMount } from 'svelte';
	import { money } from '#lib/components/Calculator/cashFlow.js';
	import { flowSteps } from './profitModel.js';

	let { view, units = [], mode = 'rent', facts = null } = $props();

	const LEVEL = 1.25;
	const out = $derived(view.out);
	const source = $derived.by(() => {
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
	const notes = $derived.by(() => {
		const list = [];
		if (mode === 'house-hack' && out > 0)
			list.push(`Without the other units, living there would cost ${money(out)} a month.`);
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

	const unitSum = $derived(
		units.length > 1 ? units.map((unit) => `${unit.label} ${money(unit.amount)}`).join(' + ') : ''
	);
	const detail = $derived([unitSum, source].filter(Boolean).join(' · '));
	const chart = $derived(flowSteps(view));
	const percent = (share) => `${share >= 10 ? Math.round(share) : share.toFixed(1)}%`;
	const TAKES = new Set(['income', 'profit']);
	const amountOf = (step) => `${view.adds || TAKES.has(step.key) ? '' : '−'}${money(step.amount)}`;

	let bars = $state();
	let stage = $state('still');

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		stage = 'waiting';
		const watcher = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				stage = 'playing';
				watcher.disconnect();
			},
			{ threshold: 0.5 }
		);
		watcher.observe(bars);
		return () => watcher.disconnect();
	});
</script>

<div class="stack">
	<div>
		<p class="stack__title">
			{view.adds ? 'What adds up to it' : 'What comes out, and what’s left'}
		</p>
		{#if detail}<p class="stack__source">{detail}</p>{/if}
	</div>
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
				<b class:stack__gauge--short={coverage.ratio < LEVEL}>{coverage.ratio.toFixed(2)}×</b>
				Rent covers the payment of {money(coverage.payment)}. Lenders want {LEVEL}× or more.
			</p>
		</div>
	{/if}
	<dl
		class="stack__bar stack__bar--{stage}"
		style:--zero="{chart.zero}%"
		style:--count={chart.steps.length}
		bind:this={bars}
	>
		{#each chart.steps as step, i (step.key)}
			<div class="stack__item stack__item--{step.key}" style:--i={i}>
				<dt>{step.label}</dt>
				<dd class="stack__track">
					<span
						class="stack__segment"
						style:top="{step.start}%"
						style:height="{step.height}%"
						aria-hidden="true"
					></span>
					<b class="stack__amount" style:top="{step.start}%">{amountOf(step)}</b>
				</dd>
				<dd class="stack__share">{percent(step.share)}</dd>
			</div>
		{/each}
	</dl>
	{#if notes.length}
		<ul class="stack__notes">
			{#each notes as note (note)}<li>{note}</li>{/each}
		</ul>
	{/if}
</div>

<style>
	.stack {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-variant-numeric: tabular-nums;
	}
	.stack :is(p, dl, dd) {
		margin: 0;
	}
	.stack__title {
		font-weight: var(--rt-weight-semibold);
	}
	.stack__source,
	.stack__share {
		color: var(--rt-ink-2);
	}
	.stack__bar {
		--gap: var(--rt-space-2);
		--step: 240ms;
		--lead: 520ms;
		display: grid;
		grid-template-columns: repeat(var(--count), minmax(3.25rem, 1fr));
		gap: var(--gap);
		padding-top: var(--rt-space-5);
		overflow-x: auto;
		overflow-y: hidden;
	}
	.stack__item {
		--tone: var(--rt-ink-2);
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: center;
	}
	.stack__item dt {
		order: 1;
		padding-top: var(--rt-space-2);
	}
	.stack__share {
		order: 2;
	}
	.stack__track {
		position: relative;
		height: calc(var(--rt-space-8) * 3);
	}
	.stack__track::before {
		content: '';
		position: absolute;
		inset: var(--zero) calc(var(--gap) * -1) auto 0;
		border-top: 1px solid var(--rt-line);
	}
	.stack__item:last-child .stack__track::before {
		right: 0;
	}
	.stack__segment {
		position: absolute;
		inset-inline: 0;
		min-height: 2px;
		border-radius: var(--rt-space-1);
		background: var(--tone);
	}
	.stack__amount {
		position: absolute;
		inset-inline: 0;
		translate: 0 calc(-100% - var(--rt-space-1));
		background: var(--rt-paper);
		white-space: nowrap;
		font-weight: var(--rt-weight-semibold);
	}
	.stack__item--income {
		--tone: var(--rt-ink);
	}
	.stack__item:is(.stack__item--loan, .stack__item--buy, .stack__item--pillar-1) {
		--tone: var(--rt-blue);
	}
	.stack__item:is(.stack__item--bills, .stack__item--rehab, .stack__item--pillar-2) {
		--tone: var(--rt-gold-3);
	}
	.stack__item:is(.stack__item--profit, .stack__item--pillar-3) {
		--tone: var(--rt-up);
	}
	.stack__item--pillar-4 {
		--tone: var(--rt-map-ramp-3);
	}
	.stack__item--pillar-5 {
		--tone: var(--rt-gold-4);
	}
	.stack__item--loss {
		--tone: var(--rt-error);
	}
	.stack__item--profit .stack__amount {
		color: var(--rt-up);
	}
	.stack__item--loss .stack__amount {
		color: var(--rt-error);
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
	.stack__gauge-text b.stack__gauge--short {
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
	.stack__bar--waiting :is(.stack__segment, .stack__amount) {
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.stack__bar--playing .stack__segment {
			animation: stack-peel 760ms var(--rt-motion-ease) both;
			animation-delay: calc(var(--lead) + (var(--i) - 1) * var(--step));
		}
		.stack__bar--playing .stack__item--income .stack__segment {
			transform-origin: bottom;
			animation: stack-rise var(--lead) var(--rt-motion-ease) both;
		}
		.stack__bar--playing .stack__item--profit .stack__segment {
			transform-origin: bottom;
			animation:
				stack-peel 760ms var(--rt-motion-ease) both,
				stack-land 520ms ease-out;
			animation-delay:
				calc(var(--lead) + (var(--i) - 1) * var(--step)),
				calc(var(--lead) + (var(--i) - 1) * var(--step) + 420ms);
		}
		.stack__bar--playing .stack__item--loss .stack__segment {
			transform-origin: top;
			animation-name: stack-rise;
		}
		.stack__bar--playing .stack__amount {
			animation: stack-tell var(--rt-motion) ease-out both;
			animation-delay: calc(var(--lead) + (var(--i) - 1) * var(--step) + 420ms);
		}
	}
	@keyframes stack-rise {
		from {
			transform: scaleY(0);
		}
	}
	@keyframes stack-peel {
		0% {
			opacity: 0;
			translate: calc(var(--i) * (-100% - var(--gap)));
		}
		18% {
			opacity: 1;
			translate: calc(var(--i) * (-100% - var(--gap)));
			animation-timing-function: var(--rt-motion-ease);
		}
		100% {
			opacity: 1;
			translate: 0;
		}
	}
	@keyframes stack-land {
		0%,
		100% {
			scale: 1;
		}
		35% {
			scale: 1.05 0.92;
		}
		65% {
			scale: 0.98 1.04;
		}
	}
	@keyframes stack-tell {
		from {
			opacity: 0;
		}
	}
</style>

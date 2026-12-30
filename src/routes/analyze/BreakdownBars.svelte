<script>
	import { onMount } from 'svelte';
	import { money } from '#lib/components/Calculator/cashFlow.js';
	import { barParts } from './profitModel.js';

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
	const bar = $derived(barParts(view));
	const percent = (share) => `${share >= 10 ? Math.round(share) : share.toFixed(1)}%`;
	const amountOf = (part) => `${part.key === 'loss' ? '−' : ''}${money(part.amount)}`;

	let chart = $state();
	let stage = $state('still');

	onMount(() => {
		if (!chart || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		stage = 'waiting';
		const watcher = new IntersectionObserver(
			(entries) => {
				if (!entries.at(-1).isIntersecting) return;
				stage = 'playing';
				watcher.disconnect();
			},
			{ threshold: 0.5 }
		);
		watcher.observe(chart);
		return () => watcher.disconnect();
	});
</script>

<div class="stack">
	<div>
		<p class="stack__income">
			<span>{view.income.label}</span>
			<b>{money(view.income.amount)}<span class="stack__per">{view.per}</span></b>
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
	{#if bar.segments.length}
		<div
			class="stack__chart stack__chart--{stage}"
			style:--count={bar.segments.length}
			bind:this={chart}
		>
			<div aria-hidden="true">
				<div class="stack__bar">
					{#each bar.segments as part, i (part.key)}
						<span
							class="stack__segment stack__tone--{part.key}"
							style:flex-grow={part.width}
							style:--i={i}
						></span>
					{/each}
				</div>
				{#if bar.uncovered}
					<span class="stack__uncovered" style:width="{bar.uncovered}%"></span>
				{/if}
			</div>
			<dl class="stack__legend">
				{#each view.parts as part, i (part.key)}
					<div class="stack__item" style:--i={i}>
						<span class="stack__dot stack__tone--{part.key}" aria-hidden="true"></span>
						<dt>{part.label}</dt>
						<dd class="stack__amount" class:stack__amount--loss={part.key === 'loss'}>
							{amountOf(part)}
						</dd>
						<dd class="stack__share">{percent(part.share)}</dd>
					</div>
				{/each}
			</dl>
		</div>
	{/if}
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
	.stack__income {
		display: flex;
		align-items: baseline;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.stack__income b {
		color: var(--rt-ink);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.stack__per {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-weight-regular);
	}
	.stack__source,
	.stack__share {
		color: var(--rt-ink-2);
	}
	.stack__chart {
		--sweep: 520ms;
		--step: 180ms;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.stack__bar {
		position: relative;
		display: flex;
		gap: 2px;
		height: var(--rt-space-7);
	}
	.stack__segment {
		flex: 1 1 0;
		min-width: 2px;
		border-radius: var(--rt-space-1);
		background: var(--tone);
	}
	.stack__segment:first-child {
		border-start-start-radius: var(--rt-space-3);
		border-end-start-radius: var(--rt-space-3);
	}
	.stack__segment:last-child {
		border-start-end-radius: var(--rt-space-3);
		border-end-end-radius: var(--rt-space-3);
	}
	.stack__uncovered {
		display: block;
		height: var(--rt-space-1);
		margin: var(--rt-space-1) 0 0 auto;
		border-radius: var(--rt-space-1);
		background: var(--rt-error);
	}
	.stack__legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2) var(--rt-space-5);
	}
	.stack__item {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		white-space: nowrap;
	}
	.stack__item dt,
	.stack__share {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.stack__dot {
		width: var(--rt-space-3);
		height: var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--tone);
	}
	.stack__amount {
		font-weight: var(--rt-weight-semibold);
	}
	.stack__amount--loss {
		color: var(--rt-error);
	}
	.stack__tone--loan,
	.stack__tone--buy,
	.stack__tone--pillar-1 {
		--tone: var(--rt-map-ramp-end);
	}
	.stack__tone--bills,
	.stack__tone--rehab,
	.stack__tone--pillar-3 {
		--tone: var(--rt-map-ramp-3);
	}
	.stack__tone--reserve,
	.stack__tone--fees,
	.stack__tone--pillar-4 {
		--tone: var(--rt-map-ramp-2);
	}
	.stack__tone--profit,
	.stack__tone--pillar-2 {
		--tone: var(--rt-cta);
	}
	.stack__tone--pillar-5 {
		--tone: color-mix(in srgb, var(--rt-map-ramp-2) 50%, var(--rt-map-ramp-start));
	}
	.stack__tone--pillar-6 {
		--tone: color-mix(in srgb, var(--rt-map-ramp-end) 55%, var(--rt-map-ramp-3));
	}
	.stack__tone--loss {
		--tone: var(--rt-error);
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
	.stack__chart--waiting {
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.stack__chart--playing .stack__bar::before {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: var(--rt-space-3);
			background: var(--rt-cta);
			transform-origin: left;
			animation:
				stack-sweep var(--sweep) var(--rt-motion-ease-out) both,
				stack-leave var(--rt-motion) ease-out forwards;
			animation-delay: 0ms, calc(var(--sweep) + (var(--count) - 1) * var(--step));
		}
		.stack__chart--playing .stack__segment {
			position: relative;
			transform-origin: left;
			animation: stack-sweep var(--rt-motion-slow) var(--rt-motion-ease-out) both;
			animation-delay: calc(var(--sweep) + var(--i) * var(--step));
		}
		.stack__chart--playing .stack__tone--profit.stack__segment {
			transform-origin: center;
			animation:
				stack-land 560ms ease-out both,
				stack-show 1ms both;
			animation-delay: calc(var(--sweep) + var(--i) * var(--step));
		}
		.stack__chart--playing .stack__item {
			animation: stack-tell var(--rt-motion-slow) var(--rt-motion-ease) both;
			animation-delay: calc(var(--sweep) + var(--i) * var(--step));
		}
		.stack__chart--playing .stack__uncovered {
			transform-origin: right;
			animation: stack-sweep var(--rt-motion-slow) var(--rt-motion-ease-out) both;
			animation-delay: calc(var(--sweep) + var(--count) * var(--step));
		}
	}
	@keyframes stack-sweep {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes stack-show {
		from {
			opacity: 0;
		}
	}
	@keyframes stack-leave {
		to {
			opacity: 0;
		}
	}
	@keyframes stack-land {
		0%,
		100% {
			scale: 1;
		}
		35% {
			scale: 1 1.25;
		}
		65% {
			scale: 1 0.92;
		}
	}
	@keyframes stack-tell {
		from {
			opacity: 0;
			translate: 0 var(--rt-space-2);
		}
	}
</style>

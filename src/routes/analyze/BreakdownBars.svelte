<script>
	import { money } from '#lib/components/Calculator/cashFlow.js';

	let { view, units = [], mode = 'rent', facts = null } = $props();

	const LEVEL = 1.25;
	const out = $derived(view.flow?.out ?? 0);
	const lead = $derived(view.income);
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
	const tracks = $derived(
		view.parts.map((part) => `minmax(var(--stack-least), ${Math.max(part.share, 1)}fr)`).join(' ')
	);
	const percent = (share) => `${share >= 10 ? Math.round(share) : share.toFixed(1)}%`;
	const amountOf = (part) => `${part.key === 'loss' ? '−' : ''}${money(part.amount)}`;
</script>

<div class="stack">
	<div>
		<p class="stack__title">
			{#if view.flow}Where the {money(lead.amount)}{view.per} goes{:else}Where it comes from{/if}
		</p>
		{#if view.flow}
			<p class="stack__source">
				{[mode === 'brrrr' ? lead.label : '', unitSum, source].filter(Boolean).join(' · ') ||
					lead.label}
			</p>
		{/if}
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
	<dl class="stack__bar" style:--stack-tracks={tracks}>
		{#each view.parts as part, i (part.key)}
			<div class="stack__item stack__item--{part.key}" style:--i={i}>
				<dt>{part.label}</dt>
				<dd class="stack__amount" class:stack__amount--loss={part.key === 'loss'}>
					{amountOf(part)}
				</dd>
				<dd class="stack__share">{percent(part.share)}</dd>
				<dd class="stack__track" aria-hidden="true">
					<span class="stack__segment" style:--share="{Math.min(part.share, 100)}%"></span>
				</dd>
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
		--stack-least: 6rem;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-4) var(--rt-space-2);
	}
	.stack__item {
		--tone: var(--rt-ink-2);
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--rt-space-2);
		min-width: 0;
	}
	.stack__item dt {
		order: 1;
		grid-column: 1 / -1;
		color: var(--rt-ink-2);
	}
	.stack__track {
		order: 2;
		grid-column: 1 / -1;
		height: var(--rt-space-1);
		margin-block: var(--rt-space-1);
		background: repeating-linear-gradient(
			90deg,
			color-mix(in srgb, var(--tone) 40%, transparent) 0 1px,
			transparent 1px 3px
		);
	}
	.stack__segment {
		display: block;
		width: var(--share);
		height: 100%;
		background: var(--tone);
		transform-origin: left;
	}
	.stack__amount {
		order: 3;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.stack__share {
		order: 4;
		align-self: center;
	}
	.stack .stack__amount--loss {
		color: var(--rt-error);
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
	@container (min-width: 28rem) {
		.stack__bar:not(:has(> :nth-child(5))) {
			grid-template-columns: var(--stack-tracks);
		}
		.stack__bar:has(> :nth-child(5)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.stack__bar:not(:has(> :nth-child(5))) .stack__item {
			grid-template-rows: auto auto 1fr auto;
			min-height: calc(var(--rt-space-8) * 2);
			border-left: 1px solid var(--tone);
		}
		.stack__bar:not(:has(> :nth-child(5))) :is(.stack__amount, .stack__share, dt) {
			padding-inline: var(--rt-space-2);
		}
		.stack__bar:not(:has(> :nth-child(5))) .stack__amount {
			order: 0;
			grid-column: 1 / -1;
		}
		.stack__bar:not(:has(> :nth-child(5))) dt {
			order: 2;
			align-self: end;
			white-space: nowrap;
		}
		.stack__bar:not(:has(> :nth-child(5))) .stack__share {
			order: 1;
			grid-column: 1 / -1;
			align-self: start;
		}
		.stack__bar:not(:has(> :nth-child(5))) .stack__track {
			order: 3;
			height: var(--rt-space-2);
			margin-bottom: 0;
		}
		.stack__bar:not(:has(> :nth-child(5))) .stack__segment {
			width: 100%;
		}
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

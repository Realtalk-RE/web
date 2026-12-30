<script>
	import { money } from '#lib/components/Calculator/cashFlow.js';

	let { line } = $props();

	const HEIGHT = 128;
	const TOP = 12;
	const BOTTOM = 24;
	const END = 56;
	const LABEL_ROOM = 16;

	let width = $state(0);

	const last = $derived(line.years);
	const kept = $derived(line.kept[last]);
	const owned = $derived(line.owned[last]);
	const paid = $derived(owned - kept);
	const high = $derived(Math.max(0, ...line.kept, ...line.owned));
	const low = $derived(Math.min(0, ...line.kept, ...line.owned));
	const x = (year) => (year / last) * Math.max(width - END, 0);
	const y = (value) => TOP + ((high - value) / (high - low || 1)) * (HEIGHT - TOP - BOTTOM);
	const path = (points) =>
		points
			.map((value, year) => `${year ? 'L' : 'M'}${x(year).toFixed(1)} ${y(value).toFixed(1)}`)
			.join('');
	const signed = (value) => `${value < 0 ? '−' : ''}${money(Math.abs(value))}`;
	const short = (value) => {
		const size = Math.abs(value);
		const text = size >= 1000 ? `$${Math.round(size / 1000)}K` : `$${Math.round(size)}`;
		return `${value < 0 ? '−' : ''}${text}`;
	};
	const keptLabel = $derived(paid > 0 ? Math.max(y(kept), y(owned) + LABEL_ROOM) : y(kept));
</script>

<div class="line">
	<p class="line__label">{line.label}</p>
	<p class="line__value" class:line__value--down={kept < 0}>{signed(kept)}</p>
	<p class="line__sub">
		{#if paid > 0}<b>+{money(paid)}</b> loan paid down{:else}At today’s numbers{/if}
	</p>
	<div class="line__stage" bind:clientWidth={width}>
		{#if width}
			<svg
				{width}
				height={HEIGHT}
				role="img"
				aria-label="After {last} years: {signed(kept)} kept, {signed(
					owned
				)} with the loan paid down"
			>
				<line class="line__zero" x1="0" x2={width} y1={y(0)} y2={y(0)} />
				{#if paid > 0}<path class="line__owned" d={path(line.owned)} />
					<text class="line__end" x={x(last) + 6} y={y(owned) + 4}>{short(owned)}</text>{/if}
				<path class="line__kept" class:line__kept--down={kept < 0} d={path(line.kept)} />
				<text class="line__end line__end--kept" x={x(last) + 6} y={keptLabel + 4}
					>{short(kept)}</text
				>
				<text x="0" y={HEIGHT - 4}>Today</text>
				<text x={x(last)} y={HEIGHT - 4} text-anchor="end">Year {last}</text>
			</svg>
		{/if}
	</div>
	<p class="line__note">
		{paid > 0 ? 'Solid is cash kept. Dotted adds the loan paid down.' : 'The line is cash kept.'} Rent
		and bills stay as they are today.
	</p>
</div>

<style>
	.line {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	p {
		margin: 0;
	}
	.line__label,
	.line__sub {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
	}
	.line__sub b {
		color: var(--rt-up);
		font-weight: var(--rt-weight-regular);
	}
	.line__value {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-weight-semibold);
	}
	.line__value--down {
		color: var(--rt-error);
	}
	.line__stage {
		min-width: 0;
		padding-block: var(--rt-space-2);
	}
	svg {
		display: block;
	}
	path {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line__owned {
		stroke-dasharray: 1 5;
	}
	.line__kept--down {
		stroke: var(--rt-error);
	}
	.line__zero {
		stroke: var(--rt-line);
	}
	text {
		fill: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
	}
	.line__end {
		fill: var(--rt-up);
		font-weight: var(--rt-weight-semibold);
	}
	.line__end--kept {
		fill: var(--rt-ink-2);
	}
	.line__note {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>

<script>
	/**
	 * RealTalk ChartCard — canvas artboard 04 "Chart". A market screen: a raised back button,
	 * the market in Display, the stat in meta, the change (rule 02: Up green, down Ink), a
	 * smooth 4px line in the same color, period chips (picked one on Line), Follow + brief
	 * buttons, and a stat list with its source and date (rule 03).
	 */
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		name = '',
		subtitle = '',
		changeLabel = '',
		changeDirection = 'up',
		points = [], // values left to right; scaled to fit
		ranges = [],
		activeRange = '',
		stats = [], // [{ label, value }]
		caption = '',
		followLabel = '',
		briefLabel = '',
		chartLabel = '',
		onback,
		onrangechange,
		onfollow,
		onbrief
	} = $props();

	const width = 390;
	const height = 200;

	/** Catmull-Rom through the points, as cubic Béziers — the canvas's smooth line. */
	let path = $derived.by(() => {
		if (points.length < 2) return '';
		const lo = Math.min(...points);
		const hi = Math.max(...points);
		const p = points.map((v, i) => [
			(i / (points.length - 1)) * width,
			16 + (1 - (v - lo) / (hi - lo || 1)) * (height - 32)
		]);
		let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
		for (let i = 0; i < p.length - 1; i++) {
			const p0 = p[i - 1] ?? p[i];
			const p1 = p[i];
			const p2 = p[i + 1];
			const p3 = p[i + 2] ?? p2;
			const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
			const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
			d += ` C${c1.map((z) => z.toFixed(1)).join(' ')} ${c2.map((z) => z.toFixed(1)).join(' ')} ${p2.map((z) => z.toFixed(1)).join(' ')}`;
		}
		return d;
	});
</script>

<div class="rt-chart-card" class:rt-chart-card--up={changeDirection === 'up'}>
	<div class="rt-chart-card__head">
		<Button variant="icon" aria-label="Back" onclick={onback}>
			<Icon name="arrow-left" size={20} />
		</Button>
		<div class="rt-chart-card__title">
			<h2 class="rt-chart-card__name">{name}</h2>
			{#if subtitle}<span class="rt-chart-card__subtitle">{subtitle}</span>{/if}
			{#if changeLabel}
				<span class="rt-chart-card__change">
					<Icon name={changeDirection === 'up' ? 'trend-up' : 'trend-down'} size={18} />
					{changeLabel}
				</span>
			{/if}
		</div>
	</div>

	<svg
		class="rt-chart-card__line"
		viewBox="0 0 {width} {height}"
		preserveAspectRatio="none"
		role="img"
		aria-label={chartLabel || `${name} ${changeLabel}`}
	>
		<path d={path} vector-effect="non-scaling-stroke" />
	</svg>

	{#if ranges.length}
		<div class="rt-chart-card__ranges" role="group" aria-label="Period">
			{#each ranges as range (range.id)}
				<button
					type="button"
					class="rt-chart-card__range"
					aria-pressed={range.id === activeRange}
					onclick={() => onrangechange?.(range.id)}
				>
					{range.label}
				</button>
			{/each}
		</div>
	{/if}

	{#if followLabel || briefLabel}
		<div class="rt-chart-card__actions">
			{#if followLabel}<Button variant="secondary" onclick={onfollow}>{followLabel}</Button>{/if}
			{#if briefLabel}<Button variant="primary" onclick={onbrief}>{briefLabel}</Button>{/if}
		</div>
	{/if}

	<dl class="rt-chart-card__stats">
		{#each stats as stat (stat.label)}
			<div class="rt-chart-card__stat">
				<dt>{stat.label}</dt>
				<dd>{stat.value}</dd>
			</div>
		{/each}
		{#if caption}<p class="rt-chart-card__caption">{caption}</p>{/if}
	</dl>
</div>

<style>
	.rt-chart-card {
		--rt-chart-color: var(--rt-ink);
		display: flex;
		flex-direction: column;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-chart-card--up {
		--rt-chart-color: var(--rt-up);
	}

	.rt-chart-card__head {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		padding: 1.5rem 1.5rem 0;
	}
	.rt-chart-card__title {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-chart-card__name {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-chart-card__subtitle {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-chart-card__change {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: 600;
		color: var(--rt-chart-color);
	}

	.rt-chart-card__line {
		display: block;
		width: 100%;
		height: 12.5rem;
		margin: 1.5rem 0;
	}
	.rt-chart-card__line path {
		fill: none;
		stroke: var(--rt-chart-color);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.rt-chart-card__ranges {
		display: flex;
		justify-content: center;
		gap: 0.5rem;
	}
	.rt-chart-card__range {
		min-width: 3.5rem;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-family: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-chart-card__range[aria-pressed='true'] {
		background: var(--rt-line);
		color: var(--rt-ink);
	}
	.rt-chart-card__range:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-chart-card__actions {
		display: flex;
		gap: 0.75rem;
		padding: 1.5rem;
	}
	.rt-chart-card__actions :global(.rt-button) {
		flex: 1;
		padding: 0 0.75rem;
	}

	.rt-chart-card__stats {
		display: flex;
		flex-direction: column;
		margin: 0 1.5rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
	}
	.rt-chart-card__stat {
		display: flex;
		justify-content: space-between;
		padding: 0.5rem 0;
	}
	.rt-chart-card__stat dt {
		color: var(--rt-ink-2);
	}
	.rt-chart-card__stat dd {
		margin: 0;
		font-weight: 600;
	}
	.rt-chart-card__caption {
		margin: 0;
		padding-top: 0.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

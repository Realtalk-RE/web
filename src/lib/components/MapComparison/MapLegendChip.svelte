<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk MapLegendChip — the metric's low/high range as a small self-contained chip
	 * (same idea as a weather/AQI badge on a map), not a full-width header bar. Its own
	 * background, sits in a corner of the map. Lives alongside MapComparison, not reused
	 * elsewhere.
	 *
	 * rampStart / rampEnd: the two ends of a two-color ramp (default: the map ramp tokens).
	 * stops: [css…] — a multi-stop ramp (e.g. an info-view ramp from ImmersiveMap/infoRamps.js),
	 *        spread evenly low → high. When given it wins over rampStart / rampEnd.
	 * variant: 'chip' (default — the small pill) | 'card' (artboard 07's top-center legend card:
	 *          label + unit, a wide bar with low / high under it, the source, and a close ×).
	 *          'card' is web only for now.
	 * unit, source, sourceHref, onclose, closeLabel: card only. The source is a link when
	 *          sourceHref is given; the × shows when onclose is given.
	 */
	let {
		label = '',
		low = 0,
		high = 100,
		rampStart = 'var(--rt-map-ramp-start)',
		rampEnd = 'var(--rt-map-ramp-end)',
		stops,
		variant = 'chip',
		unit = '',
		source = '',
		sourceHref = '',
		onclose,
		closeLabel = 'Close legend'
	} = $props();

	let ramp = $derived(stops?.length ? stops : [rampStart, rampEnd]);
	let gradient = $derived(
		ramp.length > 1 ? `linear-gradient(to right, ${ramp.join(', ')})` : ramp[0]
	);
</script>

{#if variant === 'card'}
	<div class="rt-map-legend-card" role="group" aria-label="{label} legend">
		<div class="rt-map-legend-card__name">
			<span class="rt-map-legend-card__label">{label}</span>
			{#if unit}<span class="rt-map-legend-card__meta">{unit}</span>{/if}
		</div>
		<div class="rt-map-legend-card__scale">
			<span class="rt-map-legend-card__bar" style:background={gradient}></span>
			<span class="rt-map-legend-card__ends rt-map-legend-card__meta">
				<span>{low}</span><span>{high}</span>
			</span>
		</div>
		{#if source}
			{#if sourceHref}
				<a class="rt-map-legend-card__source" href={sourceHref} target="_blank" rel="noopener"
					>{source}</a
				>
			{:else}
				<span class="rt-map-legend-card__source rt-map-legend-card__source--text">{source}</span>
			{/if}
		{/if}
		{#if onclose}
			<button
				type="button"
				class="rt-map-legend-card__close"
				aria-label={closeLabel}
				onclick={onclose}
			>
				<Icon name="x" size={18} />
			</button>
		{/if}
	</div>
{:else}
	<div class="rt-map-legend-chip">
		<span class="rt-map-legend-chip__dot" style:background={ramp.at(-1)}></span>
		<span class="rt-map-legend-chip__label">{label}</span>
		<span class="rt-map-legend-chip__range">
			<span>{low}</span>
			<span
				class="rt-map-legend-chip__bar"
				class:rt-map-legend-chip__bar--wide={ramp.length > 2}
				style:background={gradient}
			></span>
			<span>{high}</span>
		</span>
	</div>
{/if}

<style>
	.rt-map-legend-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		color: var(--rt-ink);
		white-space: nowrap;
	}

	.rt-map-legend-chip__dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.rt-map-legend-chip__label {
		font-weight: 600;
	}

	.rt-map-legend-chip__range {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}

	.rt-map-legend-chip__bar {
		display: inline-block;
		width: 3rem;
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
	}
	/* A multi-stop ramp gets a little more room so each color reads. */
	.rt-map-legend-chip__bar--wide {
		width: 4.5rem;
	}

	/* Card — artboard 07's legend: one Paper card, Lift. */
	.rt-map-legend-card {
		display: flex;
		align-items: center;
		gap: var(--rt-space-5);
		padding: 0.75rem 0.5rem 0.75rem var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-map-legend-card__name {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-map-legend-card__label {
		font-weight: 600;
		white-space: nowrap;
	}
	.rt-map-legend-card__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-map-legend-card__scale {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		width: 12.5rem;
		flex: 0 1 12.5rem;
		min-width: 6rem;
	}
	.rt-map-legend-card__bar {
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
	}
	.rt-map-legend-card__ends {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		white-space: nowrap;
	}
	.rt-map-legend-card__source {
		max-width: 10rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-map-legend-card__source:hover {
			color: var(--rt-ink);
		}
	}
	.rt-map-legend-card__source--text {
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.rt-map-legend-card__source:focus-visible,
	.rt-map-legend-card__close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.rt-map-legend-card__close {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-map-legend-card__close:hover {
			background: var(--rt-wash);
		}
	}
</style>

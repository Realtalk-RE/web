<script>
	/**
	 * RealTalk MapComparison — the full map-comparison screen (desktop): a full-bleed map as an
	 * info view with the Compare panel (city selectors, dual-bar stat rows, Clear all / Save
	 * comparison) floating over it as a card on the left — the same layout as the desktop
	 * SearchMap: cards left, controls and legend right. The map is an info view
	 * (a white city with the metric as a soft color field, drawn by ImmersiveMap) with price pins, a control stack that zooms, tilts and turns
	 * the map, a small metric legend chip, and an optional property popup when a pin is
	 * selected. The on* control callbacks still fire after the map has moved.
	 */
	import IsometricMap from './IsometricMap.svelte';
	import CompareRow from './CompareRow.svelte';
	import MapPropertyPopup from './MapPropertyPopup.svelte';
	import MapControls from './MapControls.svelte';
	import MapLegendChip from './MapLegendChip.svelte';

	let {
		metricLabel = 'Crime',
		metricMin = 0,
		metricMax = 100,
		thisCity = '',
		otherCity = '',
		rows = [], // [{ label, thisValue, otherValue, thisPercent, otherPercent }]
		grid = [],
		pins = [],
		popup = null, // null | property props for MapPropertyPopup
		onpinclick,
		onpopupclose,
		onviewhome,
		onclearall,
		onsavecomparison,
		onlayers,
		onlocate,
		onzoomin,
		onzoomout,
		oncompass,
		ontilt
	} = $props();

	let map = $state();
	let bearing = $state(Math.PI / 4);
	let pitched = $state(true);
	function track(p) {
		bearing = p.bearing;
		pitched = p.pitch > 0.1;
	}

	// Rule 05: no new tokens — each metric's ramp is just a different pair of EXISTING
	// tokens (Error for risk metrics, Up for growth metrics, the Map ramp for everything
	// else), never a new color.
	let ramp = $derived.by(() => {
		if (/crime|risk/i.test(metricLabel)) return { start: 'var(--rt-wash)', end: 'var(--rt-error)' };
		if (/growth|rent/i.test(metricLabel)) return { start: 'var(--rt-wash)', end: 'var(--rt-up)' };
		return { start: 'var(--rt-map-ramp-start)', end: 'var(--rt-map-ramp-end)' };
	});
</script>

<div class="rt-map-comparison">
	<div class="rt-map-comparison__layout">
		<aside class="rt-map-comparison__panel">
			<h2 class="rt-map-comparison__panel-title">Compare</h2>

			<div class="rt-map-comparison__cities">
				<span class="rt-map-comparison__city rt-map-comparison__city--this">
					<span class="rt-map-comparison__dot rt-map-comparison__dot--this"></span>
					This city <strong>{thisCity}</strong>
				</span>
				<span class="rt-map-comparison__city">
					<span class="rt-map-comparison__dot rt-map-comparison__dot--other"></span>
					Compare with <strong>{otherCity}</strong>
				</span>
			</div>

			<div class="rt-map-comparison__rows">
				{#each rows as row (row.label)}
					<CompareRow {...row} />
				{/each}
			</div>

			<div class="rt-map-comparison__footer">
				<button type="button" class="rt-map-comparison__link" onclick={onclearall}
					>Clear all</button
				>
				<button type="button" class="rt-map-comparison__save" onclick={onsavecomparison}
					>Save comparison</button
				>
			</div>
		</aside>

		<div class="rt-map-comparison__map">
			<IsometricMap
				bind:this={map}
				{grid}
				{pins}
				rampStart={ramp.start}
				rampEnd={ramp.end}
				label="{thisCity || 'City'} blocks colored by {metricLabel.toLowerCase()}"
				{onpinclick}
				oncamerachange={track}
			/>

			<div class="rt-map-comparison__controls">
				<MapControls
					{onlayers}
					onlocate={() => {
						map?.locate();
						onlocate?.();
					}}
					onzoomin={() => {
						map?.zoomIn();
						onzoomin?.();
					}}
					onzoomout={() => {
						map?.zoomOut();
						onzoomout?.();
					}}
					oncompass={() => {
						map?.resetNorth();
						oncompass?.();
					}}
					ontilt={() => {
						map?.toggleTilt();
						ontilt?.();
					}}
					{bearing}
					{pitched}
				/>
			</div>

			<div class="rt-map-comparison__legend-chip">
				<MapLegendChip
					label={metricLabel}
					low={metricMin}
					high={metricMax}
					rampStart={ramp.start}
					rampEnd={ramp.end}
				/>
			</div>

			{#if popup}
				<div class="rt-map-comparison__popup">
					<MapPropertyPopup {...popup} onclose={onpopupclose} {onviewhome} />
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.rt-map-comparison {
		font-family: var(--rt-font-family);
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}

	/* Full-bleed map; the Compare card floats over it on the left. */
	.rt-map-comparison__layout {
		position: relative;
		min-height: 36rem;
	}

	.rt-map-comparison__panel {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 2);
		top: 1.5rem;
		left: 1.5rem;
		width: 21rem;
		max-height: calc(100% - 3rem);
		padding: var(--rt-space-5);
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
	}
	.rt-map-comparison__panel-title {
		margin: 0 0 1rem;
		font-size: var(--rt-title-size);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}

	.rt-map-comparison__cities {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.rt-map-comparison__city strong {
		color: var(--rt-ink);
	}
	.rt-map-comparison__dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		margin-right: var(--rt-space-2);
	}
	.rt-map-comparison__dot--this {
		background: var(--rt-ink);
	}
	.rt-map-comparison__dot--other {
		background: var(--rt-blue);
	}

	.rt-map-comparison__rows {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}

	.rt-map-comparison__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 1rem;
	}
	.rt-map-comparison__link {
		border: none;
		background: transparent;
		font-size: var(--rt-meta-size);
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: underline;
		cursor: pointer;
	}
	.rt-map-comparison__save {
		padding: var(--rt-space-3) var(--rt-space-5);
		border: none;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		cursor: pointer;
	}

	.rt-map-comparison__map {
		position: absolute;
		inset: 0;
	}

	.rt-map-comparison__controls {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 1);
		top: 1.5rem;
		right: 1.5rem;
	}

	.rt-map-comparison__legend-chip {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 1);
		bottom: 2.5rem;
		right: 1.5rem;
	}

	/* A selected home's popup opens beside the Compare card, never on top of it. */
	.rt-map-comparison__popup {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 2);
		top: 1.5rem;
		left: 24rem;
	}
</style>

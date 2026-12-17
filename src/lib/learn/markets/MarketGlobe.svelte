<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import MapLegendChip from '#lib/components/MapComparison/MapLegendChip.svelte';
	import MapControls from '#lib/components/MapComparison/MapControls.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import MarketCard from './MarketCard.svelte';
	import { placeName } from './data.js';
	import { hasAnswers, misses } from './quiz.js';
	import { isSaved, toggleSaved } from './shortlist.svelte.js';

	/**
	 * Every market on Jason's globe (ImmersiveMap): one dot per market, sized by market size and
	 * colored by the score picked above the map (darker is better). Once the member has answered
	 * any of Find your market's questions (`answers`), markets that don't fit fade to gray. Tap a
	 * dot to fly there and see its card, whether it fits and why, and save it to the shortlist.
	 * The page calls focusOn(market) to do the same from a list.
	 */
	let { markets = [], byId = {}, answers = {} } = $props();

	const KINDS = [
		{ id: 'cashflow', label: 'Cash flow' },
		{ id: 'growth', label: 'Growth' },
		{ id: 'str', label: 'Short-term' },
		{ id: 'flip', label: 'Flip' },
		{ id: 'brrrr', label: 'BRRRR' },
		{ id: 'safety', label: 'Safety' }
	];
	// The map ramp tokens, light (low score) to dark (high score).
	const RAMP = [
		'var(--rt-map-ramp-start)',
		'var(--rt-map-ramp-2)',
		'var(--rt-map-ramp-3)',
		'var(--rt-map-ramp-4)',
		'var(--rt-map-ramp-end)'
	];
	const RADIUS = { primary: 7, secondary: 5, tertiary: 3.5 };
	const US = { lat: 38.5, lon: -96, zoom: 3.3, bearing: 0, pitch: 0 };

	let kind = $state('cashflow');
	let map = $state();
	let picked = $state(null);

	const colorFor = (score) =>
		score
			? RAMP[Math.min(RAMP.length - 1, Math.floor(((score - 1) / 9) * RAMP.length))]
			: 'var(--rt-line)';

	const filtering = $derived(hasAnswers(answers));
	const fits = $derived(
		filtering
			? new Set(markets.filter((m) => !misses(m, answers, markets).length).map((m) => m.id))
			: null
	);

	const overlays = $derived([
		{
			id: 'markets',
			type: 'circle',
			interactive: true,
			data: {
				type: 'FeatureCollection',
				// Fitting and big markets last, so their dots sit on top.
				features: [...markets]
					.filter((m) => Number.isFinite(m.lat) && Number.isFinite(m.lon))
					.sort(
						(a, b) =>
							(fits ? Number(fits.has(a.id)) - Number(fits.has(b.id)) : 0) ||
							RADIUS[a.tier] - RADIUS[b.tier]
					)
					.map((m) => ({
						type: 'Feature',
						geometry: { type: 'Point', coordinates: [m.lon, m.lat] },
						properties: {
							id: m.id,
							radius: (RADIUS[m.tier] ?? 4) * (fits && !fits.has(m.id) ? 0.6 : 1),
							score: fits && !fits.has(m.id) ? 0 : (m.scores?.[kind]?.score ?? 0)
						}
					}))
			},
			paint: (f) => colorFor(f.properties.score)
		}
	]);

	export function focusOn(m) {
		if (!m) return;
		picked = m;
		map?.fly({ lat: m.lat, lon: m.lon, zoom: 6.5, bearing: 0, pitch: 0 });
	}

	function onclick(hit) {
		const id = hit?.feature?.properties?.id;
		focusOn(id && byId[id]);
	}

	const pickedMisses = $derived(picked && filtering ? misses(picked, answers, markets) : []);

	function close() {
		picked = null;
		map?.fly(US);
	}

	const label = $derived(KINDS.find((k) => k.id === kind)?.label ?? '');
</script>

<section class="mg" aria-label="Markets on the map">
	<div class="mg__map">
		<ImmersiveMap
			bind:this={map}
			camera={US}
			{overlays}
			buildings={false}
			label="Every market on a globe, colored by {label.toLowerCase()} score"
			onmapclick={onclick}
		/>

		<div class="mg__top">
			<SegmentedControl
				options={KINDS}
				active={kind}
				onchange={(id) => (kind = id)}
				label="Color the map by"
				size="small"
			/>
		</div>

		<div class="mg__controls">
			<MapControls
				part="view"
				oncompass={() => map?.resetNorth()}
				onzoomin={() => map?.zoomIn()}
				onzoomout={() => map?.zoomOut()}
			/>
		</div>

		<div class="mg__legend">
			<MapLegendChip label="{label} score" low={1} high={10} />
		</div>

		{#if picked}
			<div class="mg__card">
				<MarketCard
					market={picked}
					near={byId[picked.parent] ? placeName(byId[picked.parent]) : ''}
				/>
				<div class="mg__card-actions">
					{#if filtering}
						<p class="mg__fit" class:mg__fit--no={pickedMisses.length}>
							{pickedMisses.length ? pickedMisses.join(' · ') : 'Fits what you’re looking for'}
						</p>
					{/if}
					<div class="mg__card-buttons">
						<Button variant="primary" size="compact" href="/map/markets/{picked.id}"
							>Open {picked.name}</Button
						>
						<Button variant="tint" size="compact" onclick={() => toggleSaved(picked.id)}
							>{isSaved(picked.id) ? 'Saved ✓' : 'Save'}</Button
						>
						<Button variant="link" size="compact" onclick={close}>Back to the map</Button>
					</div>
				</div>
			</div>
		{/if}
	</div>
	<p class="mg__hint">
		Tap a dot to see that market. Bigger dots are bigger markets{filtering
			? '; gray dots don’t fit what you’re looking for'
			: ''}.
	</p>
</section>

<style>
	.mg {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: 100%;
		font-family: var(--rt-font-family);
	}
	.mg__map {
		position: relative;
		width: 100%;
		height: min(60vh, 34rem);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.mg__map > :global(.rt-immersive-map) {
		position: absolute;
		inset: 0;
	}
	.mg__top {
		position: absolute;
		top: var(--rt-space-4);
		left: var(--rt-space-4);
		right: var(--rt-space-4);
		display: flex;
		justify-content: center;
	}
	.mg__controls {
		position: absolute;
		right: var(--rt-space-4);
		top: 50%;
		transform: translateY(-50%);
	}
	.mg__legend {
		position: absolute;
		left: var(--rt-space-4);
		bottom: var(--rt-space-4);
	}
	.mg__card {
		position: absolute;
		left: var(--rt-space-4);
		right: var(--rt-space-4);
		bottom: var(--rt-space-4);
		max-width: 22rem;
		margin-left: auto;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.mg__card-actions {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: 0.5rem 0.75rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
	}
	.mg__card-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.mg__fit {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-up);
	}
	.mg__fit--no {
		color: var(--rt-ink-2);
	}
	.mg__hint {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

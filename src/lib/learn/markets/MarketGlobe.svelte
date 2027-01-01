<script>
	import { untrack } from 'svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import MapLegendChip from '#lib/components/MapComparison/MapLegendChip.svelte';
	import MapControls from '#lib/components/MapComparison/MapControls.svelte';
	import MapPin from '#lib/components/ImmersiveMap/MapPin.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import MarketCard from './MarketCard.svelte';
	import { placeName } from './data.js';
	import { cameraFor, labelsThatFit } from './groups.js';
	import { hasAnswers, misses } from './quiz.js';
	import { isSaved, toggleSaved } from './shortlist.svelte.js';

	let { markets = [], byId = {}, answers = {}, loading = false, group = null, onpick } = $props();

	const KINDS = [
		{ id: 'cashflow', label: 'Cash flow' },
		{ id: 'growth', label: 'Growth' },
		{ id: 'str', label: 'Short-term' },
		{ id: 'flip', label: 'Flip' },
		{ id: 'brrrr', label: 'BRRRR' },
		{ id: 'safety', label: 'Safety' }
	];
	const RAMP = [
		'var(--rt-map-ramp-start)',
		'var(--rt-map-ramp-2)',
		'var(--rt-map-ramp-3)',
		'var(--rt-map-ramp-4)',
		'var(--rt-map-ramp-end)'
	];
	const GROUP_RADIUS = { primary: 11, secondary: 8, tertiary: 6 };
	const OUTSIDE_GROUP = 0.5;
	const RADIUS = { primary: 7, secondary: 5, tertiary: 3.5 };
	const US = { lat: 38.5, lon: -96, zoom: 3.3, bearing: 0, pitch: 0 };

	let kind = $state('cashflow');
	let map = $state();
	let picked = $state(null);
	let width = $state(0);
	let height = $state(0);
	let zoom = $state(US.zoom);

	const inGroup = $derived(group ? new Set(group.members.map((m) => m.id)) : null);
	const labels = $derived(group ? labelsThatFit(group.members, zoom, group.picked.id) : []);
	const markers = $derived(labels.map((m) => ({ id: m.id, lat: m.lat, lon: m.lon, market: m })));
	const spokes = $derived(
		(group?.members ?? [])
			.filter((m) => m.id !== group.center.id)
			.map((m) => ({
				type: 'Feature',
				properties: {},
				geometry: {
					type: 'LineString',
					coordinates: [
						[byId[m.parent].lon, byId[m.parent].lat],
						[m.lon, m.lat]
					]
				}
			}))
	);

	const groupCamera = () => cameraFor(group.members, { width, height });
	const startCamera = untrack(() => (group ? cameraFor(group.members) : US));

	function radiusOf(m) {
		if (inGroup) return inGroup.has(m.id) ? GROUP_RADIUS[m.tier] : RADIUS[m.tier] * OUTSIDE_GROUP;
		return (RADIUS[m.tier] ?? 4) * (fits && !fits.has(m.id) ? 0.6 : 1);
	}
	function scoreOf(m) {
		const dimmed = inGroup ? !inGroup.has(m.id) : fits && !fits.has(m.id);
		return dimmed ? 0 : (m.scores?.[kind]?.score ?? 0);
	}

	let shownCenter = untrack(() => group?.center.id ?? '');
	$effect(() => {
		const center = group?.center.id ?? '';
		if (center === shownCenter) return;
		shownCenter = center;
		picked = null;
		map?.fly(center ? untrack(groupCamera) : US);
	});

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
		...(spokes.length
			? [
					{
						id: 'group-lines',
						type: 'line',
						data: { type: 'FeatureCollection', features: spokes },
						paint: () => 'var(--rt-ink)',
						opacity: 0.45
					}
				]
			: []),
		{
			id: 'markets',
			type: 'circle',
			interactive: true,
			data: {
				type: 'FeatureCollection',
				features: [...markets]
					.filter((m) => Number.isFinite(m.lat) && Number.isFinite(m.lon))
					.sort(
						(a, b) =>
							(inGroup ? Number(inGroup.has(a.id)) - Number(inGroup.has(b.id)) : 0) ||
							(fits ? Number(fits.has(a.id)) - Number(fits.has(b.id)) : 0) ||
							RADIUS[a.tier] - RADIUS[b.tier]
					)
					.map((m) => ({
						type: 'Feature',
						geometry: { type: 'Point', coordinates: [m.lon, m.lat] },
						properties: {
							id: m.id,
							radius: radiusOf(m),
							score: scoreOf(m)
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
		if (id && byId[id]) onpick?.(id);
	}

	const pickedMisses = $derived(picked && filtering ? misses(picked, answers, markets) : []);

	function close() {
		picked = null;
		map?.fly(US);
	}

	const label = $derived(KINDS.find((k) => k.id === kind)?.label ?? '');
</script>

<section class="mg" aria-label="Markets on the map">
	<div class="mg__map" bind:clientWidth={width} bind:clientHeight={height}>
		{#if loading}
			<Skeleton kind="block" label="Loading the map" />
		{:else}
			<ImmersiveMap
				bind:this={map}
				camera={startCamera}
				{overlays}
				{markers}
				buildings={false}
				label="Every market on a globe, colored by {label.toLowerCase()} score"
				onmapclick={onclick}
				onready={() => group && map?.fly(groupCamera())}
				oncamerachange={() => (zoom = map?.currentCameraPosition()?.zoom ?? zoom)}
			>
				{#snippet marker(m)}
					<MapPin
						label={m.market.name}
						selected={m.market.id === group?.picked.id}
						lift={4}
						ariaLabel="Show {placeName(m.market)}"
						onclick={() => onpick?.(m.market.id)}
					/>
				{/snippet}
			</ImmersiveMap>
		{/if}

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
		Tap a dot to see that market and the ones around it. Bigger dots are bigger markets{filtering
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
		border: 1px solid var(--rt-line);
	}
	.mg__map > :global(.rt-immersive-map) {
		position: absolute;
		inset: 0;
	}
	.mg__top {
		position: absolute;
		top: 0.75rem;
		left: 0.75rem;
		right: 0.75rem;
		display: flex;
		justify-content: center;
	}
	.mg__controls {
		position: absolute;
		right: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
	}
	.mg__legend {
		position: absolute;
		left: 0.75rem;
		bottom: 0.75rem;
	}
	.mg__card {
		position: absolute;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 0.75rem;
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

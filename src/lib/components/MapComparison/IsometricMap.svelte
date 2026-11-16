<script>
	/**
	 * RealTalk IsometricMap — the map-comparison screen's map, drawn as an info view: the real
	 * city (ImmersiveMap, OpenStreetMap world data) turned white, with the metric painted on
	 * the ground as one soft color field — high and low areas melt into each other with
	 * blurred edges, the way a city-builder's info view reads. Streets and buildings stay
	 * white on top (with their shading) so the city keeps its shape. The field's color runs
	 * between two existing tokens (`rampStart` → `rampEnd`; maps and scores only).
	 * The camera starts tilted and turned 45°, and it pans, zooms, tilts and rotates.
	 *
	 * grid: { value: 0..1 }[][] (rows of cells)
	 * pins: { row, col, label, direction?: 'up' | 'down' }[]
	 * center: { lat, lon } the grid is laid around (Phoenix east valley by default)
	 */
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '../ImmersiveMap/MapPin.svelte';
	import { areaField, zoomToFit } from '../ImmersiveMap/overlays.js';

	let {
		grid = [],
		pins = [],
		rampStart = 'var(--rt-map-ramp-start)',
		rampEnd = 'var(--rt-map-ramp-end)',
		center = { lat: 33.4152, lon: -111.8315 },
		label = 'City blocks colored by the selected metric',
		selectedPin = $bindable(null),
		onpinclick,
		oncamerachange
	} = $props();

	let map = $state();

	let blocks = $derived(
		areaField({
			center,
			rows: Math.max(1, grid.length),
			cols: Math.max(1, grid[0]?.length ?? 1),
			cellMeters: 420,
			value: (r, c) => grid[r]?.[c]?.value ?? 0
		})
	);

	let overlays = $derived([
		{ id: 'metric', type: 'area', field: blocks, ramp: [rampStart, rampEnd], opacity: 0.85 }
	]);

	const start = $derived({
		...center,
		zoom: zoomToFit(center.lat, blocks.spanMeters * 1.25, 560),
		bearing: Math.PI / 4,
		pitch: 1.0
	});

	let markers = $derived(
		pins.map((pin) => ({ id: `${pin.row}-${pin.col}`, ...blocks.cellCenter(pin.row, pin.col), pin }))
	);

	export function zoomIn() {
		map?.zoomIn();
	}
	export function zoomOut() {
		map?.zoomOut();
	}
	export function resetNorth() {
		map?.resetNorth();
	}
	export function toggleTilt() {
		map?.toggleTilt();
	}
	export function locate() {
		map?.fly(start);
	}
</script>

<div class="rt-isometric-map">
	<ImmersiveMap bind:this={map} {label} camera={start} {overlays} {markers} {oncamerachange} infoView>
		{#snippet marker(m)}
			<MapPin
				label={m.pin.label}
				direction={m.pin.direction}
				selected={selectedPin === m.id}
				onclick={() => {
					selectedPin = m.id;
					onpinclick?.(m.pin);
				}}
			/>
		{/snippet}
	</ImmersiveMap>
</div>

<style>
	.rt-isometric-map {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 20rem;
	}
</style>

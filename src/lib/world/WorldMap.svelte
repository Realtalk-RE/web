<script>
	import { untrack } from 'svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import MapLegendChip from '#lib/components/MapComparison/MapLegendChip.svelte';
	import { INFO_RAMPS } from '#lib/components/ImmersiveMap/infoRamps.js';
	import { pinPrice } from '#lib/listings/pinPrice.js';
	import { buildBiomeGrid } from './biomes.js';
	import { makeFrame } from './geo.js';
	import { DEFAULT_WORLD_LAYERS, WORLD_LAYERS, YIELD_HIGH, YIELD_LOW } from './layers.js';

	const WORLD_SPAN_METERS = 3000;

	let {
		listings = [],
		center,
		selectedIndex = null,
		ownedIds = new Set(),
		layerIds = WORLD_LAYERS.map((layer) => layer.id),
		showLayers = true,
		spanMeters = WORLD_SPAN_METERS,
		onselect,
		detail
	} = $props();

	const GRID_SIZE = 192;

	let container = $state();
	let scene = $state();
	let status = $state('loading');
	let world = $state(null);
	let layers = $state({ ...DEFAULT_WORLD_LAYERS });
	let label = $state(null);

	export function snapshot() {
		return scene ? scene.snapshot() : Promise.resolve(null);
	}

	const centerKey = $derived(`${center.lat.toFixed(2)},${center.lon.toFixed(2)}`);
	const selectedListing = $derived(selectedIndex === null ? null : listings[selectedIndex]);

	function webglAvailable() {
		try {
			return !!document.createElement('canvas').getContext('webgl2');
		} catch {
			return false;
		}
	}

	$effect(() => {
		if (!container) return;
		if (!webglAvailable()) {
			status = 'unsupported';
			return;
		}
		let created;
		let cancelled = false;
		import('./scene.js').then(({ createWorldScene }) => {
			if (cancelled) return;
			created = createWorldScene(container, {
				onpick: (index) => onselect?.(index),
				onlabel: (point) => (label = point)
			});
			scene = created;
		});
		return () => {
			cancelled = true;
			created?.dispose();
			scene = undefined;
		};
	});

	$effect(() => {
		void centerKey;
		const frame = makeFrame({ lat: center.lat, lon: center.lon }, spanMeters);
		const abort = new AbortController();
		status = 'loading';
		import('./tiles.js')
			.then(({ loadWorldTiles }) => loadWorldTiles(frame, abort.signal))
			.then(
				(data) => {
					const halfUnits = frame.spanUnits / 2;
					world = {
						frame,
						data,
						biomeGrid: { grid: buildBiomeGrid(data, GRID_SIZE, halfUnits), size: GRID_SIZE }
					};
					status = 'ready';
				},
				(error) => {
					if (error?.name !== 'AbortError') status = 'failed';
				}
			);
		return () => abort.abort();
	});

	$effect(() => {
		if (!scene || !world) return;
		scene.build({
			frame: world.frame,
			world: world.data,
			biomeGrid: world.biomeGrid,
			listings,
			ownedIds
		});
		untrack(() => {
			scene.applyLayers({ ...layers }, ownedIds);
			scene.select(selectedIndex);
		});
	});

	$effect(() => {
		scene?.applyLayers({ ...layers }, ownedIds);
	});

	$effect(() => {
		scene?.select(selectedIndex);
	});
</script>

<div class="world">
	<div class="world__canvas" bind:this={container}></div>

	{#if status === 'unsupported'}
		<p class="world__notice">This browser can't draw the 3D world. Use the flat map instead.</p>
	{:else if status === 'failed'}
		<p class="world__notice">The world didn't load. Check your connection and try again.</p>
	{:else if status === 'loading'}
		<p class="world__notice">Building the world…</p>
	{/if}

	{#if label && selectedListing}
		<div class="world__tag" style:left="{label.x}px" style:top="{label.y}px">
			<span class="world__tag-price">{pinPrice(selectedListing.price)}</span>
			<span class="world__tag-title">{selectedListing.title}</span>
		</div>
	{/if}

	{#if detail && selectedListing}
		<section class="world__detail" aria-label="Home details">
			{@render detail()}
		</section>
	{/if}

	{#if showLayers}
		<div class="world__layers">
			<Surface tone="paper">
				<p class="world__layers-title">World layers</p>
				<div class="world__layers-list">
					{#each WORLD_LAYERS.filter((layer) => layerIds.includes(layer.id)) as layer (layer.id)}
						<Toggle title={layer.label} trailing bind:checked={layers[layer.id]} />
					{/each}
				</div>
			</Surface>
			{#if layers.heat}
				<MapLegendChip
					variant="card"
					label="Rent yield"
					unit="gross, per year"
					low="{Math.round(YIELD_LOW * 100)}%"
					high="{Math.round(YIELD_HIGH * 100)}%"
					stops={INFO_RAMPS.growth}
				/>
			{/if}
		</div>
	{/if}
</div>

<style>
	.world {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--rt-wash);
	}
	.world__canvas {
		position: absolute;
		inset: 0;
	}
	.world__notice {
		position: absolute;
		left: 50%;
		bottom: var(--rt-space-6);
		transform: translateX(-50%);
		margin: 0;
		padding: var(--rt-space-3) var(--rt-space-5);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		box-shadow: var(--rt-shadow-raise);
		z-index: var(--rt-z-raised);
	}
	.world__tag {
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform: translate(-50%, -100%);
		padding: var(--rt-space-2) var(--rt-space-4);
		border-radius: var(--rt-radius-card);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		box-shadow: var(--rt-shadow-lift);
		pointer-events: none;
		z-index: var(--rt-z-raised);
	}
	.world__tag-price {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.world__tag-title {
		max-width: 14rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.world__detail {
		position: absolute;
		top: var(--rt-space-4);
		left: var(--rt-space-4);
		bottom: var(--rt-space-4);
		width: 26rem;
		max-width: calc(100% - 2 * var(--rt-space-4));
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		z-index: calc(var(--rt-z-raised) + 2);
	}
	.world__layers {
		position: absolute;
		top: calc(var(--rt-space-8) + var(--rt-space-6));
		right: var(--rt-gutter);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 16rem;
		z-index: calc(var(--rt-z-raised) + 2);
	}
	.world__layers-title {
		margin: 0 0 var(--rt-space-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.world__layers-list {
		display: flex;
		flex-direction: column;
	}
</style>

<script>
	import { untrack } from 'svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import MapLegendChip from '#lib/components/MapComparison/MapLegendChip.svelte';
	import { INFO_RAMPS } from '#lib/components/ImmersiveMap/infoRamps.js';
	import { pinPrice } from '#lib/listings/pinPrice.js';
	import { buildBiomeGrid } from './biomes.js';
	import { makeFrame } from './geo.js';
	import {
		DEFAULT_WORLD_LAYERS,
		MARKET_METRICS,
		WORLD_LAYERS,
		YIELD_HIGH,
		YIELD_LOW,
		metricColor,
		metricText,
		propertyKind
	} from './layers.js';

	const WORLD_SPAN_METERS = 3000;
	const GRID_SIZE = 192;

	let {
		listings = [],
		center,
		districts = null,
		selectedIndex = null,
		ownedIds = new Set(),
		layerIds = WORLD_LAYERS.map((layer) => layer.id),
		showLayers = true,
		showSound = true,
		spanMeters = WORLD_SPAN_METERS,
		onselect,
		detail
	} = $props();

	let container = $state();
	let scene = $state();
	let status = $state('loading');
	let built = $state(null);
	let layers = $state({ ...DEFAULT_WORLD_LAYERS });
	let label = $state(null);
	let districtLabels = $state([]);
	let soundOn = $state(false);
	let sound = null;
	let marketId = $state(districts && districts.length > 1 ? 'rent_growth_1y' : '');

	export function snapshot() {
		return scene ? scene.snapshot() : Promise.resolve(null);
	}

	const districtList = $derived(
		districts ?? [{ code: '', name: '', center, listings, stats: null }]
	);
	const allListings = $derived(districtList.flatMap((d) => d.listings));
	const centersKey = $derived(
		districtList
			.map((d) => `${d.code}:${d.center.lat.toFixed(2)},${d.center.lon.toFixed(2)}`)
			.join('|')
	);
	const selectedListing = $derived(selectedIndex === null ? null : allListings[selectedIndex]);
	const marketMetric = $derived(MARKET_METRICS.find((m) => m.id === marketId) ?? null);
	const marketColors = $derived(
		new Map(
			districtList
				.map((d) => [
					d.code,
					marketMetric ? metricColor(marketMetric, d.stats?.[marketMetric.id]) : null
				])
				.filter(([, color]) => color)
		)
	);
	const shownDistrictLabels = $derived(
		districtLabels
			.filter((point) => point.name)
			.map((point) => {
				const stats = districtList.find((d) => d.code === point.code)?.stats;
				return {
					...point,
					value: marketMetric ? metricText(marketMetric, stats?.[marketMetric.id]) : null
				};
			})
	);

	function webglAvailable() {
		try {
			return !!document.createElement('canvas').getContext('webgl2');
		} catch {
			return false;
		}
	}

	function picked(index) {
		const listing = index === null ? null : allListings[index];
		if (listing) sound?.pick(propertyKind(listing.propertyType));
		onselect?.(index);
	}

	async function toggleSound() {
		if (!sound) {
			const { createTownSound } = await import('./sound.js');
			sound = createTownSound();
		}
		soundOn = !soundOn;
		sound.setEnabled(soundOn);
	}

	function chooseMarket(id) {
		marketId = marketId === id ? '' : id;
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
				onpick: picked,
				onlabel: (point) => (label = point),
				ondistricts: (points) => (districtLabels = points)
			});
			scene = created;
		});
		return () => {
			cancelled = true;
			created?.dispose();
			scene = undefined;
		};
	});

	$effect(() => () => sound?.dispose());

	$effect(() => {
		void centersKey;
		const wanted = untrack(() => districtList);
		const abort = new AbortController();
		status = 'loading';
		import('./tiles.js')
			.then(({ loadWorldTiles }) =>
				Promise.all(
					wanted.map((district) => {
						const frame = makeFrame(
							{ lat: district.center.lat, lon: district.center.lon },
							spanMeters
						);
						return loadWorldTiles(frame, abort.signal).then((data) => ({
							frame,
							data,
							biomeGrid: {
								grid: buildBiomeGrid(data, GRID_SIZE, frame.spanUnits / 2),
								size: GRID_SIZE
							}
						}));
					})
				)
			)
			.then(
				(loaded) => {
					built = loaded;
					status = 'ready';
				},
				(error) => {
					if (error?.name !== 'AbortError') status = 'failed';
				}
			);
		return () => abort.abort();
	});

	$effect(() => {
		if (!scene || !built?.length || built.length !== districtList.length) return;
		scene.build({
			districts: districtList.map((district, index) => ({
				code: district.code,
				name: district.name,
				listings: district.listings,
				frame: built[index].frame,
				world: built[index].data,
				biomeGrid: built[index].biomeGrid
			})),
			ownedIds
		});
		untrack(() => {
			scene.applyLayers({ ...layers }, ownedIds);
			scene.applyMarket(marketColors);
			scene.select(selectedIndex);
		});
	});

	$effect(() => {
		scene?.applyLayers({ ...layers }, ownedIds);
	});

	$effect(() => {
		scene?.applyMarket(marketColors);
	});

	$effect(() => {
		scene?.select(selectedIndex);
	});

	let firstLayerChange = true;
	$effect(() => {
		void JSON.stringify(layers);
		void marketId;
		if (firstLayerChange) {
			firstLayerChange = false;
			return;
		}
		sound?.tick();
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

	{#each shownDistrictLabels as point (point.code)}
		<div class="world__district" style:left="{point.x}px" style:top="{point.y}px">
			<span class="world__district-name">{point.name}</span>
			{#if point.value}<span class="world__district-value">{point.value}</span>{/if}
		</div>
	{/each}

	{#if showSound}
		<div class="world__sound">
			<Button variant="tint" size="compact" aria-pressed={soundOn} onclick={toggleSound}>
				{soundOn ? 'Sound on' : 'Sound off'}
			</Button>
		</div>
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
				{#if districtList.length > 1}
					<p class="world__layers-title world__layers-title--gap">Market</p>
					<div class="world__market">
						{#each MARKET_METRICS as metric (metric.id)}
							<Button
								variant={metric.id === marketId ? 'primary' : 'outline'}
								size="compact"
								aria-pressed={metric.id === marketId}
								onclick={() => chooseMarket(metric.id)}
							>
								{metric.label}
							</Button>
						{/each}
					</div>
				{/if}
			</Surface>
			{#if marketMetric && districtList.length > 1}
				<MapLegendChip
					variant="card"
					label={marketMetric.label}
					unit={marketMetric.unit}
					low={marketMetric.lowText}
					high={marketMetric.highText}
					stops={INFO_RAMPS[marketMetric.ramp]}
				/>
			{/if}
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
		top: var(--rt-space-3);
		right: var(--rt-space-3);
		max-height: calc(100% - 2 * var(--rt-space-3));
		overflow-y: auto;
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
	.world__layers-title--gap {
		margin-top: var(--rt-space-4);
	}
	.world__market {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.world__sound {
		position: absolute;
		top: var(--rt-space-3);
		left: var(--rt-space-3);
		z-index: calc(var(--rt-z-raised) + 2);
	}
	.world__district {
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform: translate(-50%, -50%);
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		box-shadow: var(--rt-shadow-raise);
		pointer-events: none;
		z-index: var(--rt-z-raised);
	}
	.world__district-name {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.world__district-value {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.world__layers-list {
		display: flex;
		flex-direction: column;
	}
</style>

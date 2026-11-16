<script>
	/**
	 * Canvas artboard 07 — Map · desktop. The full-bleed map with its cards on the left
	 * (search + filters + homes, or Map tools once Compare is pressed), the controls on the
	 * right and the info-view legend top center. The map is an info view whenever data
	 * is on it: the city goes white, then certain data (price, rent growth) colors the
	 * buildings and roads, and uncertain data (crime) sits on the ground as a soft red haze
	 * with police stations as dots.
	 */
	import SearchMap from '#lib/components/SearchMap/SearchMap.svelte';
	import MapComparison from '#lib/components/MapComparison/MapComparison.svelte';
	import MapTools from '#lib/components/MapTools/MapTools.svelte';
	import { sampleInfoViews } from '#lib/listings/data.js';

	const mapGrid = Array.from({ length: 6 }, (_, row) =>
		Array.from({ length: 6 }, (_, col) => ({
			value: Math.max(0.1, Math.sin(row * 0.8) * Math.cos(col * 0.8) * 0.5 + 0.5)
		}))
	);

	let infoViews = $state([]);
	let activeInfoView = $state('crime');

	// Map tools, open on the Compare card (sample numbers — this is the design board).
	let toolsInfoView = $state('rent-growth');
	let toolsOpen = $state(true);
	let toolsStage = $state('compare');
	let toolsLevel = $state('city');
	let toolsOther = $state('aus');
	const toolsIcons = { crime: 'shield', 'rent-growth': 'growth', price: 'tag' };
	let toolsLayers = $derived(
		infoViews.map((v) => ({ id: v.id, label: v.label, icon: toolsIcons[v.id] ?? 'layers' }))
	);
	const toolsLevels = [
		{ id: 'city', label: 'City', icon: 'map', noun: 'city' },
		{ id: 'property', label: 'Property', icon: 'home', noun: 'home' }
	];
	const toolsCities = [
		{ id: 'aus', name: 'Austin', note: 'Median price $525,000' },
		{ id: 'dfw', name: 'Dallas–Fort Worth', note: 'Median price $395,000' },
		{ id: 'ind', name: 'Indianapolis', note: 'Median price $265,000' },
		{ id: 'las', name: 'Las Vegas', note: 'Median price $445,000' }
	];
	const toolsHomes = [
		{ id: 'b', name: '$389,000 · Mesa', note: '3 bd · 2 ba · Mesa' },
		{ id: 'c', name: '$455,000 · Mesa', note: 'Duplex · Mesa' }
	];
	const toolsRows = [
		{
			label: 'Median price',
			thisValue: '$438,000',
			otherValue: '$525,000',
			thisPercent: 83,
			otherPercent: 100
		},
		{
			label: 'Median rent',
			thisValue: '$2,140/mo',
			otherValue: '$2,050/mo',
			thisPercent: 100,
			otherPercent: 96
		},
		{
			label: 'Rent growth, 1 year',
			thisValue: '+3.1%',
			otherValue: '−1.2%',
			thisPercent: 100,
			otherPercent: 40
		}
	];
	const toolsHomeRows = [
		{
			label: 'Price',
			thisValue: '$412,500',
			otherValue: '$389,000',
			thisPercent: 100,
			otherPercent: 94
		},
		{
			label: 'Days listed',
			thisValue: '34',
			otherValue: '12',
			thisPercent: 100,
			otherPercent: 35
		}
	];
	const sampleListings = [
		{
			price: 412500,
			originalPrice: 425000,
			monthlyDelta: '-$196/mo',
			specs: '3 bd · 2 ba · Mesa',
			priceCut: true
		},
		{ price: 455000, monthlyDelta: '+$140/mo', specs: 'Duplex · Mesa' },
		{ price: 298000, specs: '2 bd · 1 ba · Gilbert' }
	];
	const samplePins = [
		{ x: 20, y: 25 },
		{ x: 55, y: 20 },
		{ x: 35, y: 45, callout: '$412k', calloutDirection: 'down' },
		{ x: 70, y: 50 },
		{ x: 25, y: 70 }
	];
	$effect(() => {
		sampleInfoViews().then((loaded) => (infoViews = loaded));
	});
</script>

<section class="board">
	<p class="board__no">07 · Map · desktop</p>

	<h2>Search · info view</h2>
	<p class="note">
		Search, filters and homes on the left; controls on the right; the legend top center. With no Map
		tools given, the top control is the layers button, which switches info views.
	</p>
	<div class="frame">
		<SearchMap
			variant="desktop"
			placeholder="Mesa, AZ"
			pins={samplePins}
			homesCount={312}
			listings={sampleListings}
			{infoViews}
			bind:activeInfoView
			onfilter={() => {}}
			onlistingclick={() => {}}
		/>
	</div>

	<h2>Compare · Map tools</h2>
	<p class="note">
		The Compare button (top of the controls) opens Map tools in the left column: what to map, and
		what to compare it with. One card is open at a time; the other folds into a pill. Sample
		numbers.
	</p>
	<div class="frame">
		<SearchMap
			variant="desktop"
			placeholder="Mesa, AZ"
			pins={samplePins}
			homesCount={312}
			listings={sampleListings}
			{infoViews}
			bind:activeInfoView={toolsInfoView}
			bind:toolsOpen
			onfilter={() => {}}
			onlistingclick={() => {}}
		>
			{#snippet tools()}
				<MapTools
					layers={toolsLayers}
					bind:activeLayer={toolsInfoView}
					bind:stage={toolsStage}
					levels={toolsLevels}
					bind:level={toolsLevel}
					thisName={toolsLevel === 'city' ? 'Phoenix' : '$412,500 · Mesa'}
					options={toolsLevel === 'city' ? toolsCities : toolsHomes}
					bind:otherId={toolsOther}
					onlevelchange={(id) => (toolsOther = id === 'city' ? 'aus' : 'b')}
					rows={toolsLevel === 'city' ? toolsRows : toolsHomeRows}
					source={toolsLevel === 'city'
						? 'Sources · Zillow ZHVI, Zillow ZORI · Sample data'
						: 'Listed on Zillow · Sample data'}
					onclearall={() => {
						toolsStage = 'metric';
						toolsLevel = 'city';
						toolsOther = null;
					}}
					onsave={() => {}}
					onclose={() => (toolsOpen = false)}
				/>
			{/snippet}
		</SearchMap>
	</div>

	<h2>Compare · overlay (older)</h2>
	<p class="note">
		The earlier Compare screen, kept as a component. /map no longer uses it — the map's Compare
		button opens Map tools instead.
	</p>
	<div class="frame">
		<MapComparison
			metricLabel="Crime"
			metricMin={4}
			metricMax={61}
			thisCity="Phoenix, AZ"
			otherCity="Austin, TX"
			rows={[
				{
					label: 'Median price',
					thisValue: '$438,000',
					otherValue: '$525,000',
					thisPercent: 83,
					otherPercent: 100
				},
				{
					label: 'Median rent',
					thisValue: '$2,140/mo',
					otherValue: '$2,050/mo',
					thisPercent: 100,
					otherPercent: 96
				},
				{
					label: 'Rent growth, 1 year',
					thisValue: '+3.1%',
					otherValue: '-1.2%',
					thisPercent: 100,
					otherPercent: 40
				},
				{
					label: 'Crime per 1,000 residents',
					thisValue: '41',
					otherValue: '39',
					thisPercent: 67,
					otherPercent: 64
				},
				{
					label: 'Property tax rate',
					thisValue: '0.62%',
					otherValue: '1.81%',
					thisPercent: 34,
					otherPercent: 100
				}
			]}
			grid={mapGrid}
			pins={[
				{ row: 1, col: 1, label: '$455k' },
				{ row: 1, col: 4, label: '$412k', direction: 'down' },
				{ row: 3, col: 2, label: '$398k', direction: 'down' },
				{ row: 4, col: 3, label: '$405k' }
			]}
			onpinclick={() => {}}
			onclearall={() => {}}
			onsavecomparison={() => {}}
			onlayers={() => {}}
			onlocate={() => {}}
			onzoomin={() => {}}
			onzoomout={() => {}}
			oncompass={() => {}}
		/>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no,
	.note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	h2 {
		margin: 3rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.frame {
		width: 100%;
		height: 40rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.frame :global(.rt-map-comparison) {
		height: 100%;
	}
	.frame :global(.rt-map-comparison__layout) {
		height: 100%;
	}
</style>

<script>
	import TownWidget from '#lib/components/TownWidget/TownWidget.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import WorldMap from '#lib/world/WorldMap.svelte';
	import TownShare from './TownShare.svelte';
	import { locateHomes, marketSpot } from './geocode.js';
	import { getTownShare, setPropertyLocation, setTownShare } from './api.js';
	import { savedSpots, visibilityBody } from './townShare.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { centerOf, districtsOf, worldHomesOf } from './worldHomes.js';

	let {
		properties = [],
		holdings = [],
		summary,
		source = '',
		canAdd = true,
		shareable = false,
		expanded = $bindable(false),
		dock,
		onadd,
		onopen,
		onclose
	} = $props();

	const HOME_SPAN_METERS = 1200;
	const WORLD_LAYER_IDS = ['types', 'biomes', 'heat'];
	const FALLBACK_CENTER = { lat: 39.8283, lon: -98.5795 };

	let spots = $state(new Map());
	let chosenMarket = $state('');
	let selectedId = $state('');
	let worldRef = $state();
	let shareOpen = $state(false);
	let visibility = $state(null);

	const districts = $derived(districtsOf(holdings));
	const activeMarket = $derived(
		districts.some((d) => d.code === chosenMarket) ? chosenMarket : (districts[0]?.code ?? '')
	);
	const homes = $derived(
		worldHomesOf(
			holdings.filter((p) => String(p.market ?? '').toUpperCase() === activeMarket),
			spots
		)
	);
	const worldCenter = $derived(centerOf(homes, FALLBACK_CENTER));
	const ownedIds = $derived(new Set(homes.map((home) => home.id)));
	const selectedIndex = $derived.by(() => {
		const index = homes.findIndex((home) => home.id === selectedId);
		return index === -1 ? null : index;
	});
	const selected = $derived(properties.find((p) => p.id === selectedId) ?? null);

	$effect(() => {
		const abort = new AbortController();
		const saved = savedSpots(holdings);
		const unsaved = holdings.filter((home) => !saved.has(home.id));
		locateHomes(unsaved, abort.signal).then(
			(found) => {
				spots = new Map([...found, ...saved]);
				if (!shareable) return;
				for (const home of unsaved) {
					const spot = found.get(home.id);
					const fallback = marketSpot(home);
					const looked = fallback && spot?.lat === fallback.lat && spot?.lon === fallback.lon;
					if (spot && home.address && !looked) setPropertyLocation(home.id, spot).catch(() => {});
				}
			},
			() => {}
		);
		return () => abort.abort();
	});

	$effect(() => {
		if (!shareable) return;
		getTownShare().then(
			(found) => (visibility = found),
			() => {}
		);
	});

	async function chooseVisibility(choice) {
		const before = visibility;
		visibility = visibilityBody(choice);
		try {
			await setTownShare(visibility);
		} catch {
			visibility = before;
		}
	}

	function pick(index) {
		selectedId = index === null ? '' : (homes[index]?.id ?? '');
	}

	function chooseMarket(code) {
		chosenMarket = code;
		selectedId = '';
	}
</script>

{#snippet world(full)}
	<WorldMap
		bind:this={worldRef}
		listings={homes}
		center={worldCenter}
		{selectedIndex}
		{ownedIds}
		layerIds={WORLD_LAYER_IDS}
		showLayers={full}
		spanMeters={HOME_SPAN_METERS}
		onselect={pick}
	/>
{/snippet}

{#snippet footer(addHome)}
	<div class="homes-world__foot">
		<div class="homes-world__summary">
			<p class="homes-world__title">{summary.title}</p>
			{#if summary.detail}<p class="homes-world__detail">{summary.detail}</p>{/if}
			{#if source}<p class="homes-world__detail">{source}</p>{/if}
		</div>
		{#if districts.length > 1}
			<ul class="homes-world__markets" aria-label="Markets">
				{#each districts as district (district.code)}
					<li>
						<Button
							variant={district.code === activeMarket ? 'primary' : 'outline'}
							size="compact"
							aria-pressed={district.code === activeMarket}
							onclick={() => chooseMarket(district.code)}
						>
							{district.name}
							{district.count}
						</Button>
					</li>
				{/each}
			</ul>
		{/if}
		<div class="homes-world__actions">
			{#if selected}
				<Button variant="outline" size="compact" onclick={() => onopen?.(selected.id)}>
					Open {selected.title}
				</Button>
			{/if}
			{#if shareable && me.handle}
				<Button variant="outline" size="compact" onclick={() => (shareOpen = true)}>Share</Button>
			{/if}
			{#if canAdd && onadd}
				<Button size="compact" onclick={addHome}>Add property</Button>
			{/if}
		</div>
	</div>
{/snippet}

<TownShare
	bind:open={shareOpen}
	handle={me.handle}
	{visibility}
	onchange={chooseVisibility}
	capture={() => worldRef?.snapshot()}
/>

<TownWidget
	bind:expanded
	{properties}
	{summary}
	{source}
	{canAdd}
	{world}
	{footer}
	{dock}
	{onadd}
	{onopen}
	{onclose}
/>

<style>
	.homes-world__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.homes-world__title,
	.homes-world__detail {
		margin: 0;
	}
	.homes-world__detail {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.homes-world__markets,
	.homes-world__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>

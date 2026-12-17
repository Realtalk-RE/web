<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import TownWidget from '#lib/components/TownWidget/TownWidget.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import WorldMap from '#lib/world/WorldMap.svelte';
	import TownShare from './TownShare.svelte';
	import { locateHomes, marketSpot } from './geocode.js';
	import { getTownShare, setPropertyLocation, setTownShare } from './api.js';
	import { savedSpots, visibilityBody } from './townShare.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { listProfiles } from '#lib/market/markets.js';
	import { placeFor } from '#lib/places/places.js';
	import { centerOf, districtsOf, worldHomesOf } from './worldHomes.js';

	let {
		properties = [],
		holdings = [],
		summary,
		source = '',
		canAdd = true,
		loading = false,
		shareable = false,
		expanded = $bindable(false),
		dock,
		onadd,
		onopen,
		onclose
	} = $props();

	const HOME_SPAN_METERS = 800;
	const WORLD_LAYER_IDS = ['types', 'biomes', 'heat'];
	const FALLBACK_CENTER = { lat: 39.8283, lon: -98.5795 };

	let spots = $state(new Map());
	let profiles = $state({});
	let selectedId = $state('');
	let worldRef = $state();
	let shareOpen = $state(false);
	let visibility = $state(null);

	const MAX_DISTRICTS = 6;

	const townDistricts = $derived(
		districtsOf(holdings)
			.slice(0, MAX_DISTRICTS)
			.map((district) => {
				const listings = worldHomesOf(
					holdings.filter((p) => String(p.market ?? '').toUpperCase() === district.code),
					spots
				);
				const marketCenter = placeFor(district.code)?.center ?? FALLBACK_CENTER;
				return {
					code: district.code,
					name: district.name,
					center: centerOf(listings, marketCenter),
					listings,
					stats: profiles[district.code] ?? null
				};
			})
	);
	const homes = $derived(townDistricts.flatMap((district) => district.listings));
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
		listProfiles().then((found) => (profiles = found));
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
</script>

{#snippet world(full)}
	{#if loading}
		<Skeleton kind="block" />
	{:else}
		<WorldMap
			bind:this={worldRef}
			districts={townDistricts}
			{selectedIndex}
			{ownedIds}
			layerIds={WORLD_LAYER_IDS}
			showLayers={full}
			spanMeters={HOME_SPAN_METERS}
			onselect={pick}
		/>
	{/if}
{/snippet}

{#snippet footer(addHome)}
	<div class="homes-world__foot">
		<div class="homes-world__summary">
			{#if loading}
				<p class="homes-world__title"><Skeleton width="10rem" /></p>
				<p class="homes-world__detail"><Skeleton width="8rem" /></p>
				<p class="homes-world__detail"><Skeleton width="9rem" /></p>
			{:else}
				<p class="homes-world__title">{summary.title}</p>
				{#if summary.detail}<p class="homes-world__detail">{summary.detail}</p>{/if}
				{#if source}<p class="homes-world__detail">{source}</p>{/if}
			{/if}
		</div>
		<div class="homes-world__actions">
			{#if selected}
				<Button variant="outline" size="compact" onclick={() => onopen?.(selected.id)}>
					Open {selected.title}
				</Button>
			{/if}
			{#if shareable && (loading || me.handle)}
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
	world={loading || townDistricts.length ? world : undefined}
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
	.homes-world__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>

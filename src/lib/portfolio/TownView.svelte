<script>
	import WorldMap from '#lib/world/WorldMap.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { getPublicTown } from './api.js';
	import { centerOf, districtsOf } from './worldHomes.js';
	import { publicTownHomes } from './townShare.js';

	let { handle } = $props();

	const HOME_SPAN_METERS = 800;
	const WORLD_LAYER_IDS = ['types', 'biomes', 'heat'];
	const FALLBACK_CENTER = { lat: 39.8283, lon: -98.5795 };

	let status = $state('loading');
	let town = $state(null);
	let chosenMarket = $state('');

	const districts = $derived(districtsOf(town?.homes ?? []));
	const activeMarket = $derived(
		districts.some((d) => d.code === chosenMarket) ? chosenMarket : (districts[0]?.code ?? '')
	);
	const homes = $derived(
		publicTownHomes({
			homes: (town?.homes ?? []).filter(
				(home) => String(home.market ?? '').toUpperCase() === activeMarket || !activeMarket
			)
		})
	);
	const center = $derived(centerOf(homes, FALLBACK_CENTER));
	const ownedIds = $derived(new Set(homes.map((home) => home.id)));
	const doors = $derived(homes.reduce((sum, home) => sum + home.units, 0));

	$effect(() => {
		const wanted = handle;
		status = 'loading';
		town = null;
		getPublicTown(wanted).then(
			(found) => {
				if (wanted !== handle) return;
				town = found;
				status = found?.homes?.length ? 'ready' : 'empty';
			},
			() => {
				if (wanted === handle) status = 'error';
			}
		);
	});
</script>

<section class="town-view" aria-label="{handle}'s town">
	{#if status === 'loading'}
		<div class="town-view__world"><Skeleton kind="block" label="Loading town" /></div>
		<div class="town-view__foot">
			<div>
				<p class="town-view__title">@{handle}’s town</p>
				<p class="town-view__detail"><Skeleton width="9rem" /></p>
			</div>
		</div>
	{:else if status === 'error'}
		<EmptyState
			icon="home"
			title="Could not load this town"
			note="Check your connection and try again."
		/>
	{:else if status === 'empty'}
		<EmptyState
			icon="home"
			title="No town to show"
			note="@{handle} hasn’t shared a town, or hasn’t added a home yet."
		/>
	{:else}
		<div class="town-view__world">
			<WorldMap
				listings={homes}
				{center}
				{ownedIds}
				layerIds={WORLD_LAYER_IDS}
				showLayers={false}
				spanMeters={HOME_SPAN_METERS}
			/>
		</div>
		<div class="town-view__foot">
			<div>
				<p class="town-view__title">@{handle}’s town</p>
				<p class="town-view__detail">
					{homes.length}
					{homes.length === 1 ? 'property' : 'properties'} · {doors}
					{doors === 1 ? 'door' : 'doors'}
					{#if town.visibility === 'area'}
						· Placed to the neighborhood{/if}
				</p>
			</div>
			{#if districts.length > 1}
				<ul class="town-view__markets" aria-label="Markets">
					{#each districts as district (district.code)}
						<li>
							<Button
								variant={district.code === activeMarket ? 'primary' : 'outline'}
								size="compact"
								aria-pressed={district.code === activeMarket}
								onclick={() => (chosenMarket = district.code)}
							>
								{district.name}
								{district.count}
							</Button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
</section>

<style>
	.town-view {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.town-view__world {
		position: relative;
		width: 100%;
		aspect-ratio: 4 / 3;
		min-height: 18rem;
		max-height: 40rem;
		overflow: hidden;
		border-radius: var(--rt-radius-card);
	}
	.town-view__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.town-view__title,
	.town-view__detail {
		margin: 0;
	}
	.town-view__detail {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.town-view__markets {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>

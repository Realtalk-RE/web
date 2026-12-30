<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import SponsoredSlot from '#lib/ads/SponsoredSlot.svelte';
	import HomeCard from '#lib/components/HomeCard/HomeCard.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { goto } from '$app/navigation';
	import { homeSaves } from '#lib/wishlist/homeSaves.svelte.js';
	import { propertyTypes, propertyTypeFor, homesOfType } from '#lib/properties/types.js';

	let { data } = $props();
	const types = propertyTypes.map((t) => ({ id: t.id, label: t.name }));
	const openType = (id) => goto(`/properties/${id}`, { reset: false });
	const saves = homeSaves();
	const type = $derived(propertyTypeFor(data.typeId));

	let homes = $state([]);
	let loading = $state(true);

	$effect(() => {
		const current = type;
		homes = [];
		loading = true;
		homesOfType(current).then((loaded) => {
			if (current !== type) return;
			homes = loaded;
			loading = false;
		});
	});
</script>

<svelte:head><title>{type.name} · RealTalk</title></svelte:head>

<PageSheet title={type.name} intro={type.intro}>
	<div class="property__switch">
		<SubMenu items={types} active={type.id} label="Property types" onpick={openType}>
			<SegmentedControl
				size="small"
				label="Property types"
				options={types}
				active={type.id}
				onchange={openType}
			/>
		</SubMenu>
	</div>

	<div class="property__actions">
		<Button variant="primary" onclick={() => goto('/analyze/cash-flow')}>Run the numbers</Button>
		<Button variant="tertiary" onclick={() => goto('/me/profile?tab=doors')}>Add one you own</Button
		>
	</div>

	<h2 class="property__head">For sale in our markets</h2>
	{#if loading}
		<div class="property__homes">
			<SkeletonGroup label="Loading homes" count={6}><HomeCard loading /></SkeletonGroup>
		</div>
	{:else if homes.length}
		<div class="property__homes">
			{#each homes as home, index (home.card.id)}
				<HomeCard
					{...home.card}
					saved={saves.has(home.card.id)}
					onsave={(saved) => saves.set(home.market, home.listing, saved)}
				/>
				{#if index === 2}<SponsoredSlot topic="listings" />{/if}
			{/each}
		</div>
	{:else}
		<EmptyState
			fill
			icon="home"
			title="No {type.name.toLowerCase()} listed right now"
			note={type.matches
				? 'Nothing of this kind is for sale in Phoenix, Austin, Dallas–Fort Worth, Indianapolis or Las Vegas today. Check back soon.'
				: 'Listings don’t say which homes are ' +
					type.name.toLowerCase() +
					', so there’s nothing to show here yet. Browse a market instead.'}
		>
			{#snippet action()}
				<Button variant="outline" onclick={() => goto('/markets')}>See all markets</Button>
			{/snippet}
		</EmptyState>
	{/if}
</PageSheet>

<style>
	.property__switch {
		display: flex;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.property__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-4);
	}
	.property__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.property__homes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-6) var(--rt-space-5);
	}
</style>

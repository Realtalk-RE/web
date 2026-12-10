<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import SponsoredSlot from '#lib/ads/SponsoredSlot.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { goto } from '$app/navigation';
	import { propertyTypes, propertyTypeFor, homesOfType } from '#lib/properties/types.js';

	let { data } = $props();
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
		<SegmentedControl
			size="small"
			label="Property types"
			options={propertyTypes.map((t) => ({ id: t.id, label: t.name }))}
			active={type.id}
			onchange={(id) => goto(`/properties/${id}`, { reset: false })}
		/>
	</div>

	<div class="property__actions">
		<Button variant="primary" onclick={() => goto('/analyze/cash-flow')}>Run the numbers</Button>
		{#if type.forum}
			<Button variant="tertiary" onclick={() => goto('/forums')}>Ask in the forums</Button>
		{/if}
		<Button variant="tertiary" onclick={() => goto('/portfolio')}>Add one you own</Button>
	</div>

	<h2 class="property__head">For sale in our markets</h2>
	{#if loading}
		<div class="property__homes">
			{#each { length: 6 }, index (index)}
				<Skeleton kind="card" label="Loading homes" />
			{/each}
		</div>
	{:else if homes.length}
		<div class="property__homes">
			{#each homes as home, index (home.id)}
				<PropertyCard size="compact" {...home} />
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
		gap: var(--rt-space-5);
	}
</style>

<script>
	import Seo from '#lib/Seo.svelte';
	/**
	 * Property manager reviews — canvas artboard 12. Members rate the managers in their market
	 * on the four things that burn landlords: paying on time, surprise fees, answering, and
	 * tenant quality (/api/v1/managers). One ManagerReview card per company, most-reviewed
	 * first — no ranking we invent.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import ManagerReview from '#lib/components/ManagerReview/ManagerReview.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { listManagers, markets } from '#lib/landlord/data.js';

	let managers = $state([]);
	let market = $state('PHX');
	let loadedFor = $state('');

	$effect(() => {
		const current = market;
		listManagers(current).then((found) => {
			if (current !== market) return;
			managers = found;
			loadedFor = current;
		});
	});

	const shown = $derived(managers.filter((m) => m.market === market));
</script>

<Seo
	title="Property manager reviews"
	description="Reviews of property managers from verified owners."
/>

<PageSheet
	title="Manager reviews"
	intro="Before you hand someone your rent, see how they treat the owners they already have."
>
	<div class="managers__filter">
		<SegmentedControl
			label="Market"
			options={markets}
			active={market}
			onchange={(id) => (market = id)}
		/>
	</div>

	<div class="managers__list">
		{#each shown as manager (manager.id)}
			<ManagerReview {...manager} />
		{:else}
			{#if loadedFor === market}
				<EmptyState
					icon="star"
					title="No reviews in this market yet"
					note="Use a manager here? Your review helps the next owner pick the right one."
				/>
			{:else}
				<Skeleton kind="card" height="8rem" count={2} label="Loading reviews" />
			{/if}
		{/each}
	</div>

	<p class="managers__source">
		Reviews from RealTalk members who use these companies · scores average every review
	</p>
</PageSheet>

<style>
	.managers__filter {
		max-width: 24rem;
	}
	.managers__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
		gap: 1.5rem;
		align-items: start;
	}
	.managers__empty,
	.managers__source {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

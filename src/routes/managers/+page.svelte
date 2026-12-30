<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import Seo from '#lib/Seo.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import ManagerReview from '#lib/components/ManagerReview/ManagerReview.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { listManagers, markets, loadingManager } from '#lib/landlord/data.js';

	let managers = $state([]);
	let market = $state('PHX');
	let loadedFor = $state('');
	let loadedOn = $state('');

	$effect(() => {
		const current = market;
		listManagers(current).then((found) => {
			if (current !== market) return;
			managers = found;
			loadedFor = current;
			loadedOn = new Date().toLocaleDateString('en-US', {
				month: 'short',
				day: 'numeric',
				year: 'numeric'
			});
		});
	});

	const shown = $derived(managers.filter((m) => m.market === market));
	const hasScores = $derived(shown.some((m) => m.ratings.length));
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
		<SubMenu items={markets} active={market} label="Market" onpick={(id) => (market = id)}>
			<SegmentedControl
				label="Market"
				options={markets}
				active={market}
				onchange={(id) => (market = id)}
			/>
		</SubMenu>
	</div>

	<div class="managers__list">
		{#each shown as manager (manager.id)}
			<ManagerReview {...manager} />
		{:else}
			{#if loadedFor === market}
				<EmptyState
					icon="star"
					title="No reviews in this market yet"
					note="You can’t add a review on the web yet."
				/>
			{:else}
				<SkeletonGroup label="Loading reviews" count={2}
					><ManagerReview {...loadingManager} loading /></SkeletonGroup
				>
			{/if}
		{/each}
	</div>

	{#if hasScores}
		<p class="managers__source">
			Source: RealTalk member reviews · scores average every review as of {loadedOn}
		</p>
	{/if}
</PageSheet>

<style>
	.managers__filter {
		max-width: 24rem;
	}
	.managers__list > :global(.rt-empty-state),
	.managers__list > :global(.rt-empty) {
		grid-column: 1 / -1;
	}
	.managers__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
		gap: var(--rt-space-5);
		align-items: start;
	}
	.managers__source {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

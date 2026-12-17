<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import MapTabs from '#lib/MapTabs.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import MarketCard from '#lib/learn/markets/MarketCard.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import { recommended } from '#lib/learn/markets/data.js';

	const MIX = { cashflow: 'Cash flow', growth: 'Growth', balanced: 'Balanced' };

	let result = $state(null);

	$effect(() => {
		recommended().then((r) => (result = r));
	});

	const tier = $derived(result?.viewerTier ?? 'free');
</script>

<Seo
	title="RealTalk Recommends"
	description="The real estate markets RealTalk would look at now: a mix of cash flow, growth and safety, where people are moving."
/>

<PageSheet
	title="RealTalk Recommends"
	intro="The markets we’d look at now: a mix of cash flow, growth and safety, weighted toward where people are moving."
>
	{#snippet toolbar()}
		<MapTabs active="recommended" />
	{/snippet}
	<div class="rr">
		<MarketGate>
			{#if !result}
				<SkeletonGroup label="Loading our picks">
					<ol class="rr__list">
						{#each { length: 3 }, i (i)}
							<li>
								<div class="rr__mix"><Skeleton kind="block" width="5rem" height="1.75rem" /></div>
								<MarketCard loading />
								<p class="rr__why"><Skeleton lines={3} /></p>
							</li>
						{/each}
					</ol>
				</SkeletonGroup>
			{:else if !result.picks.length}
				<EmptyState
					icon="star"
					title="Our picks are coming soon"
					note="In the meantime, take the quiz to find the markets that fit you."
				>
					{#snippet action()}
						<Button variant="primary" href="/map/markets?ask=1">Find my market</Button>
					{/snippet}
				</EmptyState>
			{:else if tier !== 'elite'}
				<MarketGate
					need="elite"
					{tier}
					title="RealTalk Recommends is for Elite members"
					note="Elite members see our picks whenever they like, with why we picked each one."
				/>
			{:else}
				{#if !result.approved}
					<p class="rr__draft">Draft: not on the live site until David approves the list.</p>
				{/if}
				<ol class="rr__list">
					{#each result.picks as p (p.id)}
						<li>
							<div class="rr__mix"><Tag label={MIX[p.mix] ?? 'Pick'} kind="accent" /></div>
							<MarketCard market={p} />
							<p class="rr__why">{p.why}</p>
						</li>
					{/each}
				</ol>
			{/if}
		</MarketGate>
	</div>
</PageSheet>

<style>
	.rr {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rr__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: var(--rt-space-5);
		width: 100%;
	}
	.rr__list li {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rr__why,
	.rr__draft {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.rr__draft {
		padding: 0.5rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-weight: var(--rt-title-weight);
	}
</style>

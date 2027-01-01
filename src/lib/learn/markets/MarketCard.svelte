<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import ScoreMeter from './ScoreMeter.svelte';
	import { CARD_STAT_LABELS, TIERS, cardStats } from './metrics.js';
	import { placeName } from './data.js';

	let {
		market = {},
		near = '',
		nearby = 0,
		around = '',
		aroundHref = '',
		loading = false
	} = $props();

	const stats = $derived(
		loading
			? CARD_STAT_LABELS.map((label) => ({ label }))
			: [
					...cardStats(market.metrics),
					...(market.rental ? [{ label: 'Rentals', value: market.rental.label }] : [])
				]
	);
	const nearbyLabel = $derived(
		nearby ? `${nearby} smaller ${nearby === 1 ? 'market' : 'markets'} nearby` : ''
	);
</script>

<Card>
	<div class="mc">
		<div class="mc__head">
			{#if loading}
				<span class="mc__name"><Skeleton width="10rem" /></span>
			{:else}
				<a class="mc__name" href="/map/markets/{market.id}">{placeName(market)}</a>
				<Tag label={TIERS[market.tier]?.label ?? market.tier} />
			{/if}
		</div>
		{#if near}<p class="mc__meta">
				Near {near}{#if market.distance_mi}&nbsp;· {market.distance_mi} mi{/if}
			</p>{/if}
		<ScoreMeter
			score={market.scores?.cashflow}
			name="Cash flow"
			{loading}
			label="{placeName(market)} cash flow score"
		/>
		<ScoreMeter
			score={market.scores?.growth}
			name="Growth"
			{loading}
			label="{placeName(market)} growth score"
		/>
		{#if stats.length}
			<dl class="mc__stats">
				{#each stats as s (s.label)}
					<div>
						<dt>{s.label}</dt>
						<dd>
							{#if loading}<Skeleton width="4rem" />{:else}{s.value}{/if}
						</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if loading && nearby}
			<p class="mc__meta"><Skeleton width="10rem" /></p>
		{:else if around}<p class="mc__meta">
				<a class="mc__around" href={aroundHref} data-sveltekit-reset="false">{around}</a>
			</p>{:else if nearbyLabel}<p class="mc__meta">{nearbyLabel}</p>{/if}
	</div>
</Card>

<style>
	.mc {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.mc__head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
	}
	.mc__name {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
		text-decoration: none;
	}
	@media (hover: hover) {
		.mc__name:hover {
			text-decoration: underline;
		}
	}
	.mc__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mc__around {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
	}
	.mc__stats {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem 1rem;
	}
	.mc__stats dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mc__stats dd {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		font-variant-numeric: tabular-nums;
	}
</style>

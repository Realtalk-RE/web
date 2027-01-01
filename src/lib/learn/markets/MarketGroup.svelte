<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { TIERS } from './metrics.js';
	import { placeName } from './data.js';
	import { isSaved, toggleSaved } from './shortlist.svelte.js';

	let { group, hrefOf, zip = '', fit = '', onclose } = $props();

	const picked = $derived(group.picked);
	const center = $derived(group.center);

	const scoresOf = (m) =>
		[
			m.scores?.cashflow && `Cash flow ${m.scores.cashflow.score}`,
			m.scores?.growth && `Growth ${m.scores.growth.score}`
		]
			.filter(Boolean)
			.join(' · ');
	const milesOf = (m) => (m.distance_mi ? `${m.distance_mi} mi` : '');
</script>

{#snippet row(m, nested = false)}
	<a
		class="gr__row"
		class:gr__row--nested={nested}
		href={hrefOf(m.id)}
		data-sveltekit-reset="false"
		aria-current={m.id === picked.id ? 'true' : undefined}
	>
		<span class="gr__words">
			<b>{placeName(m)}</b>
			<span>{scoresOf(m)}</span>
		</span>
		<span class="gr__miles">{milesOf(m)}</span>
	</a>
{/snippet}

<Card>
	<section class="gr" aria-label="Markets around {placeName(center)}">
		<div class="gr__head">
			<h2>{placeName(picked)}</h2>
			<Tag label={TIERS[picked.tier]?.label ?? picked.tier} />
		</div>
		<p class="gr__note">
			{scoresOf(picked)}{#if fit}<br />{fit}{/if}
		</p>
		<div class="gr__actions">
			<Button variant="primary" size="compact" href="/map/markets/{picked.id}"
				>Open {picked.name}</Button
			>
			{#if zip}
				<Button variant="tint" size="compact" href="/map/markets/{picked.id}/{zip}"
					>Open zip {zip}</Button
				>
			{/if}
			<Button variant="tint" size="compact" onclick={() => toggleSaved(picked.id)}
				>{isSaved(picked.id) ? 'Saved ✓' : 'Save'}</Button
			>
			<Button variant="link" size="compact" onclick={onclose}>See all markets</Button>
		</div>

		{#if center.id !== picked.id}
			<h3>{TIERS[center.tier]?.label}</h3>
			{@render row(center)}
		{/if}

		{#if group.secondary.length}
			<h3>Secondary markets around {center.name}</h3>
			<ul>
				{#each group.secondary as { market, smaller } (market.id)}
					<li>
						{@render row(market)}
						{#if smaller.length}
							<p class="gr__near">Tertiary markets near {market.name}</p>
							<ul>
								{#each smaller as m (m.id)}<li>{@render row(m, true)}</li>{/each}
							</ul>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if group.tertiary.length}
			<h3>Tertiary markets around {center.name}</h3>
			<ul>
				{#each group.tertiary as m (m.id)}<li>{@render row(m)}</li>{/each}
			</ul>
		{/if}
		{#if group.members.length === 1}
			<p class="gr__note">No smaller markets are grouped with {center.name}.</p>
		{/if}
	</section>
</Card>

<style>
	.gr {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.gr__head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.gr h2,
	.gr h3,
	.gr p,
	.gr ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gr h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.gr h3 {
		padding-top: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.gr .gr__note,
	.gr .gr__near {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.gr .gr__near {
		padding: var(--rt-space-2) 0 0 var(--rt-space-5);
	}
	.gr__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.gr__row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--rt-space-3);
		min-height: 2.75rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.gr__row--nested {
		margin-left: var(--rt-space-5);
	}
	.gr__row[aria-current] {
		background: var(--rt-wash);
	}
	@media (hover: hover) {
		.gr__row:hover {
			background: var(--rt-wash);
		}
	}
	.gr__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.gr__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.gr__words span,
	.gr__miles {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.gr__miles {
		flex: none;
		font-variant-numeric: tabular-nums;
	}
</style>

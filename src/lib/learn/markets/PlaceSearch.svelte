<script>
	import Input from '#lib/components/Input/Input.svelte';
	import { TIERS } from './metrics.js';
	import { placeName, searchPlaces } from './data.js';

	/** Search every market by city and every neighborhood by zip code or town. */
	let { label = 'Search a city or zip code' } = $props();

	let q = $state('');
	let results = $state([]);
	let searched = $state('');

	$effect(() => {
		const term = q.trim();
		if (term.length < 2) {
			results = [];
			searched = '';
			return;
		}
		const t = setTimeout(() => {
			searchPlaces(term).then((r) => {
				if (q.trim() !== term) return;
				results = r;
				searched = term;
			});
		}, 200);
		return () => clearTimeout(t);
	});

	const hrefOf = (r) =>
		r.kind === 'market' ? `/learn/markets/${r.id}` : `/learn/markets/${r.market.id}/${r.id}`;
	const metaOf = (r) =>
		r.kind === 'market'
			? (TIERS[r.tier]?.label ?? '')
			: `Zip code in the ${placeName(r.market)} market`;
</script>

<div class="ps">
	<Input kind="search" {label} placeholder="Atlanta, Boise, 30307…" bind:value={q} />
	{#if results.length}
		<ul class="ps__results" aria-label="Search results">
			{#each results as r (`${r.kind}:${r.id}`)}
				<li>
					<a class="ps__hit" href={hrefOf(r)}>
						<span class="ps__name">{r.kind === 'market' ? placeName(r) : r.name}</span>
						<span class="ps__meta">{metaOf(r)}</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else if searched}
		<p class="ps__none">No city or zip code matches “{searched}”.</p>
	{/if}
</div>

<style>
	.ps {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: 100%;
		max-width: var(--rt-width-read);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.ps__results {
		list-style: none;
		margin: 0;
		padding: 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
		background: var(--rt-paper);
	}
	.ps__results li + li {
		border-top: 1px solid var(--rt-line);
	}
	.ps__hit {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		padding: 0.75rem 1rem;
		color: var(--rt-ink);
		text-decoration: none;
	}
	@media (hover: hover) {
		.ps__hit:hover {
			background: var(--rt-wash);
		}
	}
	.ps__name {
		font-weight: var(--rt-title-weight);
	}
	.ps__meta,
	.ps__none {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: right;
	}
	.ps__none {
		text-align: left;
	}
</style>

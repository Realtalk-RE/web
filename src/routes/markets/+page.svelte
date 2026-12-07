<script>
	import Seo from '#lib/Seo.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import Landmark from '#lib/components/Landmark/Landmark.svelte';
	import { allMarkets } from '#lib/market/markets.js';

	const LANDMARK_SIZE = 28;
	const COUNTRIES = ['United States', 'Canada'];
	const byName = (a, b) => a.name.localeCompare(b.name);
	const groups = COUNTRIES.map((country) => ({
		country,
		cities: allMarkets.filter((m) => (m.country ?? 'United States') === country).sort(byName)
	}));
</script>

<Seo
	title="Discover markets"
	description="Prices, rents and stories for every city RealTalk covers."
/>

<div class="discover-page">
	<main class="discover">
		<header class="discover__intro">
			<h1 class="discover__display">Discover Markets</h1>
			<p class="discover__lede">
				Each market is its own feed of stories, homes for sale and charts. Pick a city to see it.
			</p>
		</header>

		{#each groups as group (group.country)}
			<section class="discover__section" aria-label={group.country}>
				<h3 class="discover__country">{group.country}</h3>
				<div class="discover__grid">
					{#each group.cities as city (city.code)}
						<CategoryTile
							label={city.name}
							count={city.state ?? city.place.split(', ').pop()}
							href="/markets/{city.code}"
							tone={city.tone}
							flat
						>
							{#snippet mark()}<Landmark name={city.landmark} size={LANDMARK_SIZE} />{/snippet}
						</CategoryTile>
					{/each}
				</div>
			</section>
		{/each}
	</main>
</div>

<style>
	.discover-page {
		background: var(--rt-wash);
	}
	.discover {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		box-sizing: border-box;
		max-width: 80rem;
		margin: 0 auto;
		padding: var(--rt-space-7) var(--rt-space-5) 5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.discover__display {
		margin: 0 0 var(--rt-space-4);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.discover__lede {
		margin: 0;
		max-width: 40rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.discover__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.discover__country {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.discover__grid {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--rt-space-4);
	}
	@media (max-width: 70rem) {
		.discover__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media (max-width: 56rem) {
		.discover__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 40rem) {
		.discover__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 767px) {
		.discover {
			padding-inline: 1rem;
		}
	}
</style>

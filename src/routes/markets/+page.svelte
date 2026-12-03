<script>
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import Landmark from '#lib/components/Landmark/Landmark.svelte';
	import { allMarkets } from '#lib/market/markets.js';

	const LANDMARK_SIZE = 28;
	const cities = [...allMarkets].sort((a, b) => a.name.localeCompare(b.name));
</script>

<svelte:head><title>Discover markets · RealTalk</title></svelte:head>

<main class="discover">
	<header class="discover__intro">
		<h1 class="discover__display">Discover Markets</h1>
		<p class="discover__lede">
			Each market is its own feed of stories, homes for sale and charts. Pick a city to see it.
		</p>
	</header>

	<section class="discover__section" aria-label="All markets">
		<div class="discover__grid">
			{#each cities as city (city.code)}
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
</main>

<style>
	.discover {
		display: flex;
		flex-direction: column;
		gap: 3rem;
		box-sizing: border-box;
		max-width: 80rem;
		margin: 0 auto;
		padding: 3rem 1.25rem 5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.discover__display {
		margin: 0 0 0.75rem;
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
		gap: 1rem;
	}
	.discover__grid {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.75rem;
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

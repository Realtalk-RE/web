<script>
	import Icon from '../Icon/Icon.svelte';

	let { value = 0, reviews = undefined, size = 16 } = $props();

	const STARS = 5;
	const score = $derived(value.toFixed(1));
	const reviewsLabel = $derived(
		reviews === undefined
			? ''
			: `${reviews.toLocaleString('en-US')} ${reviews === 1 ? 'review' : 'reviews'}`
	);
</script>

{#snippet row()}
	{#each { length: STARS }, i (i)}<Icon name="star" weight="fill" {size} />{/each}
{/snippet}

<span class="rt-star-rating">
	<span class="rt-star-rating__stars" role="img" aria-label="{score} out of {STARS} stars">
		<span class="rt-star-rating__row">{@render row()}</span>
		<span
			class="rt-star-rating__row rt-star-rating__row--earned"
			style:clip-path="inset(0 {100 - (value / STARS) * 100}% 0 0)">{@render row()}</span
		>
	</span>
	<b aria-hidden="true">{score}</b>
	{#if reviewsLabel}<span class="rt-star-rating__reviews">{reviewsLabel}</span>{/if}
</span>

<style>
	.rt-star-rating {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 0 var(--rt-space-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-star-rating__stars {
		position: relative;
		display: inline-flex;
	}
	.rt-star-rating__row {
		display: inline-flex;
		color: var(--rt-line);
	}
	.rt-star-rating__row--earned {
		position: absolute;
		inset: 0;
		color: var(--rt-gold-3);
	}
	.rt-star-rating__reviews {
		color: var(--rt-ink-2);
	}
</style>

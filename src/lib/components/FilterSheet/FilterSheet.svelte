<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk FilterSheet — the full-screen Filters sheet: title + close, a price
	 * RangeSlider, a Strategy RadioCard list, and a Clear all / Show N homes footer.
	 *
	 * variant: 'mobile' (default — narrow card, sections stacked) | 'desktop' (a wide card
	 *          with price and strategy side by side). Same convention as SearchMap /
	 *          PricingModal / SettingsList / SpacesRoom — the caller picks the variant.
	 * The body scrolls inside the card when it is taller than the space it is given, so
	 * the header and footer always stay on screen.
	 */
	import RangeSlider from '../RangeSlider/RangeSlider.svelte';
	import RadioCard from '../RadioCard/RadioCard.svelte';
	import Button from '../Button/Button.svelte';

	let {
		title = 'Filters',
		priceBars = [],
		priceMin = 0,
		priceMax = 1000000,
		priceLow = $bindable(0),
		priceHigh = $bindable(1000000),
		strategies = [], // [{ id, icon, title, subtitle }]
		selectedStrategy = $bindable(''),
		homesCount = 0,
		onclose,
		onclearall,
		onshowhomes,
		variant = 'mobile'
	} = $props();
</script>

<div class="rt-filter-sheet rt-filter-sheet--{variant}" role="dialog" aria-modal="true" aria-label={title}>
	<header class="rt-filter-sheet__header">
		<h1 class="rt-filter-sheet__title">{title}</h1>
		<button type="button" class="rt-filter-sheet__close" onclick={onclose} aria-label="Close"
			><Icon name="x" size={18} /></button
		>
	</header>

	<div class="rt-filter-sheet__body">
	<section class="rt-filter-sheet__section">
		<h2>Price</h2>
		<RangeSlider
			bars={priceBars}
			min={priceMin}
			max={priceMax}
			bind:low={priceLow}
			bind:high={priceHigh}
			format={(n) => `$${n.toLocaleString()}`}
		/>
	</section>

	<section class="rt-filter-sheet__section">
		<h2>Strategy</h2>
		<div class="rt-filter-sheet__strategies">
			{#each strategies as strategy (strategy.id)}
				<RadioCard
					icon={strategy.icon}
					title={strategy.title}
					subtitle={strategy.subtitle}
					selected={strategy.id === selectedStrategy}
					onselect={() => (selectedStrategy = strategy.id)}
				/>
			{/each}
		</div>
	</section>
	</div>

	<footer class="rt-filter-sheet__footer">
		<button type="button" class="rt-filter-sheet__clear" onclick={onclearall}>Clear all</button>
		<Button variant="secondary" onclick={onshowhomes}>Show {homesCount.toLocaleString()} homes</Button>
	</footer>
</div>

<style>
	.rt-filter-sheet {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 24rem;
		max-height: 100%;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
		font-family: var(--rt-font-family);
		overflow: hidden;
	}

	.rt-filter-sheet__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.5rem 1.5rem 0.5rem;
	}
	.rt-filter-sheet__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		color: var(--rt-ink);
	}
	.rt-filter-sheet__close {
		border: none;
		background: transparent;
		color: var(--rt-ink-2);
		font-size: 1rem;
		cursor: pointer;
	}

	.rt-filter-sheet__body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.rt-filter-sheet__section {
		padding: 1rem 1.5rem;
	}
	.rt-filter-sheet__section h2 {
		margin: 0 0 1rem;
		font-size: var(--rt-title-size);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}

	.rt-filter-sheet__strategies {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	/* Desktop — a wide card: price on the left, strategy on the right. */
	.rt-filter-sheet--desktop {
		max-width: 46rem;
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-filter-sheet--desktop .rt-filter-sheet__header {
		padding: 2rem 2rem 0.5rem;
	}
	.rt-filter-sheet--desktop .rt-filter-sheet__body {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		padding: 0 0.5rem;
	}
	.rt-filter-sheet--desktop .rt-filter-sheet__footer {
		padding: 1.25rem 2rem;
	}

	.rt-filter-sheet__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.25rem 1.5rem;
		border-top: 1px solid var(--rt-line);
	}
	.rt-filter-sheet__clear {
		border: none;
		background: transparent;
		font-size: var(--rt-body-size);
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: underline;
		cursor: pointer;
	}
</style>

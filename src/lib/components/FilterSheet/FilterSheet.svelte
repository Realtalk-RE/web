<script>
	import Icon from '../Icon/Icon.svelte';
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
		strategies = [],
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
			step={5000}
			label="Price"
			format={(n) => `$${n.toLocaleString()}`}
		/>
	</section>

	<section class="rt-filter-sheet__section">
		<h2>Strategy</h2>
		<div class="rt-filter-sheet__strategies" role="radiogroup" aria-label="Strategy">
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
		<Button variant="ghost" onclick={onclearall}>Clear all</Button>
		<Button variant="secondary" onclick={onshowhomes}>Show {homesCount.toLocaleString()} homes</Button>
	</footer>
</div>

<style>
	.rt-filter-sheet {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: none;
		max-height: 90dvh;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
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
		font-size: var(--rt-body-size);
		cursor: pointer;
	}

	.rt-filter-sheet__body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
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
		gap: var(--rt-space-3);
	}

	.rt-filter-sheet--desktop {
		max-width: 46rem;
		max-height: 100%;
		border-radius: var(--rt-radius-squircle-40);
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
		padding: var(--rt-space-5) 2rem;
	}

	.rt-filter-sheet__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--rt-space-5) 1.5rem;
	}
</style>

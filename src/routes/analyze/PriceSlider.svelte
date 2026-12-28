<script>
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Slider from '#lib/components/Slider/Slider.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { cashReturn, priceAt, priceRange } from '#lib/calculators/priceSlider.js';

	let {
		calculator,
		values = $bindable(),
		adjust = (next) => next,
		measure = cashReturn
	} = $props();

	const start = $derived(Number(values.price) || 0);
	const range = $derived(priceRange(start));
	let offset = $derived.by(() => {
		void start;
		void calculator.id;
		return 0;
	});

	const priceFor = (n) => priceAt(start, range.step, n);
	const withPrice = (price) => adjust({ ...values, price: String(price) });
	const returnFor = (n) => (n ? measure(calculator, withPrice(priceFor(n))) : before);

	const before = $derived(start > 0 ? measure(calculator, values) : null);
	const after = $derived(returnFor(offset));
	const price = $derived(priceFor(offset));
	const gap = $derived(Math.abs(price - start));

	const money = (n) => formatValue(n, 'money');
	const percent = (n) => formatValue(n, 'percent');
	const spoken = (n) => {
		const found = returnFor(n);
		return `${money(priceFor(n))}${found ? `, ${percent(found.value)} cash-on-cash` : ''}`;
	};
</script>

{#if before}
	<Surface tone="well" padded={false} as="section" aria-labelledby="price-slider-title">
		<div class="price-slider">
			<div class="price-slider__words">
				<h2 id="price-slider-title">What if you paid a different price?</h2>
				<p>Drag the bar to change the house price and watch your return move with it.</p>
			</div>
			<dl class="price-slider__figures">
				<div>
					<dt>House price</dt>
					<dd>{money(price)}</dd>
				</div>
				<div>
					<dt>{before.label}</dt>
					<dd
						class:price-slider__up={after?.value >= 0}
						class:price-slider__down={after?.value < 0}
					>
						{after ? percent(after.value) : '–'}
					</dd>
				</div>
			</dl>
			<Slider
				label="House price"
				min={-range.reach}
				max={range.reach}
				bind:value={offset}
				format={(n) => money(priceFor(n))}
				valueText={spoken}
			/>
			<p class="price-slider__note">
				{#if offset && after}
					{money(gap)}
					{offset < 0 ? 'less' : 'more'} than your {money(start)} price moves your return from
					{percent(before.value)} to {percent(after.value)}.
				{:else}
					This is your price now. Everything else in your numbers stays as you have it, and
					estimates that follow the price move with it.
				{/if}
			</p>
			<div class="price-slider__actions">
				<Button variant="primary" disabled={!offset} onclick={() => (values = withPrice(price))}
					>Use this price</Button
				>
				<Button variant="ghost" disabled={!offset} onclick={() => (offset = 0)}
					>Back to my price</Button
				>
			</div>
		</div>
	</Surface>
{/if}

<style>
	.price-slider {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-6);
		color: var(--rt-ink);
	}
	.price-slider__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.price-slider h2 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: 600;
	}
	.price-slider p {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.price-slider__figures {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
	}
	.price-slider__figures > div {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--rt-space-1);
	}
	.price-slider__figures > div:last-child {
		text-align: right;
	}
	.price-slider dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.price-slider dd {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.price-slider dd.price-slider__up {
		color: var(--rt-up);
	}
	.price-slider dd.price-slider__down {
		color: var(--rt-down);
	}
	.price-slider p.price-slider__note {
		min-height: calc(var(--rt-meta-line) * 2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.price-slider__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	@media (max-width: 767px) {
		.price-slider {
			padding: var(--rt-space-5) var(--rt-space-4);
		}
		.price-slider p.price-slider__note {
			min-height: calc(var(--rt-meta-line) * 3);
		}
		.price-slider__actions :global(.rt-button) {
			flex: 1;
		}
	}
</style>

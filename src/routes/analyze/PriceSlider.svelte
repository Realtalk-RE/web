<script>
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Slider from '#lib/components/Slider/Slider.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		cashReturn,
		dealWorks,
		highestWorking,
		pickedReturn,
		priceAt,
		priceRange,
		ruleFor
	} from '#lib/calculators/priceSlider.js';

	let {
		calculator,
		values = $bindable(),
		picked = $bindable(null),
		rule = ruleFor(calculator),
		adjust = (next) => next,
		measure = cashReturn,
		works = dealWorks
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
	const limit = $derived(
		before && rule ? highestWorking(start, range, (n) => works(calculator, withPrice(n))) : null
	);
	const fits = $derived(
		limit === null ? null : { price: priceFor(limit), result: returnFor(limit) }
	);
	const fails = $derived(
		!!before && !!rule && !works(calculator, offset ? withPrice(price) : values)
	);
	const shown = $derived(fails ? fits : { price, result: after });

	$effect(() => {
		picked = offset ? pickedReturn(before, after) : null;
	});

	const money = (n) => formatValue(n, 'money');
	const percent = (n) => formatValue(n, 'percent');
	const spoken = (n) => {
		const found = returnFor(n);
		return `${money(priceFor(n))}${found ? `, ${percent(found.value)} cash-on-cash` : ''}${rule && n > (limit ?? -Infinity) ? ', doesn’t work' : ''}`;
	};
</script>

{#if before}
	<Surface tone="well" padded={false} as="section" aria-labelledby="price-slider-title">
		<div class="price-slider">
			<div class="price-slider__words">
				<h2 id="price-slider-title">What if you paid a different price?</h2>
				<p>
					{rule
						? 'Drag the bar to change the house price. A price that doesn’t work is crossed out, next to what it needs to be.'
						: 'Drag the bar to pick a price and watch your return change.'}
				</p>
			</div>
			<dl class="price-slider__figures">
				<div>
					<dt>{fails && fits ? 'Price it needs to be' : 'House price'}</dt>
					<dd>
						{#if fails}<s>{money(price)}</s>{/if}
						{#if shown}<b>{money(shown.price)}</b>{/if}
					</dd>
				</div>
				<div>
					<dt>{before.label}</dt>
					<dd>
						{#if fails && after}<s>{percent(after.value)}</s>{/if}
						{#if shown?.result}
							<b
								class:price-slider__up={shown.result.value >= 0}
								class:price-slider__down={shown.result.value < 0}>{percent(shown.result.value)}</b
							>
						{/if}
					</dd>
				</div>
			</dl>
			<Slider
				label="House price"
				min={Math.min(-range.reach, limit ?? 0)}
				max={range.reach}
				bind:value={offset}
				format={(n) => money(priceFor(n))}
				valueText={spoken}
			/>
			<p class="price-slider__note">
				{#if fails && fits}
					{money(price)} doesn’t work. To {rule}, the price needs to be {money(fits.price)} or less.
				{:else if fails}
					{money(price)} doesn’t work, and a lower price alone won’t fix it. The rent or the loan has
					to change too.
				{:else if !rule && offset && after}
					At {money(price)} your return goes from {percent(before.value)} to {percent(after.value)}.
				{:else if !rule}
					Right now you earn {percent(before.value)} on the cash you put in.
				{:else if offset && after}
					{money(price)} works. It moves your return from {percent(before.value)} to {percent(
						after.value
					)}.
				{:else}
					Your price works.{fits && limit < range.reach
						? ` You could pay up to ${money(fits.price)} before it stops working.`
						: ''}
				{/if}
			</p>
			<div class="price-slider__actions">
				<Button
					variant="primary"
					disabled={!shown || shown.price === start}
					onclick={() => (values = withPrice(shown.price))}
					>{shown && shown.price !== start ? `Use ${money(shown.price)}` : 'Use this price'}</Button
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
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		margin: 0;
	}
	.price-slider__figures > div {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--rt-space-1);
	}
	.price-slider__figures > div:last-child dd {
		justify-content: flex-end;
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
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--rt-space-3);
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.price-slider dd b {
		font-weight: 600;
	}
	.price-slider dd s {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-down);
	}
	.price-slider dd .price-slider__up {
		color: var(--rt-up);
	}
	.price-slider dd .price-slider__down {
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

<script>
	import { untrack } from 'svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Slider from '#lib/components/Slider/Slider.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		cashReturn,
		dealWorks,
		highestWorking,
		priceAt,
		priceRange,
		ruleFor
	} from '#lib/calculators/priceSlider.js';

	let {
		calculator,
		values = $bindable(),
		rule = ruleFor(calculator),
		adjust = (next) => next,
		measure = cashReturn,
		works = dealWorks
	} = $props();

	let start = $state(Number(values.price) || 0);
	let offset = $state(0);
	let slid = '';
	const range = $derived(priceRange(start));

	$effect.pre(() => {
		const now = String(values.price ?? '');
		untrack(() => {
			if (now === slid) return;
			slid = '';
			start = Number(now) || 0;
			offset = 0;
		});
	});

	const priceFor = (n) => priceAt(start, range.step, n);
	const withPrice = (price) => adjust({ ...values, price: String(price) });
	const returnFor = (n) => (n ? measure(calculator, withPrice(priceFor(n))) : before);
	function slide(n) {
		slid = String(priceFor(n));
		values = withPrice(slid);
	}

	const before = $derived(start > 0 ? measure(calculator, withPrice(start)) : null);
	const after = $derived(returnFor(offset));
	const price = $derived(priceFor(offset));
	const limit = $derived(
		before && rule ? highestWorking(start, range, (n) => works(calculator, withPrice(n))) : null
	);
	const fits = $derived(
		limit === null ? null : { price: priceFor(limit), result: returnFor(limit) }
	);
	const fails = $derived(!!before && !!rule && !works(calculator, values));
	const shown = $derived(fails ? fits : { price, result: after });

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
				<h2 id="price-slider-title">Adjust the price</h2>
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
				oninput={slide}
				format={(n) => money(priceFor(n))}
				valueText={spoken}
			/>
		</div>
	</Surface>
{/if}

<style>
	.price-slider {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		color: var(--rt-ink);
	}
	.price-slider :global(.rt-slider__ends) {
		display: none;
	}
	.price-slider__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.price-slider h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.price-slider p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.price-slider dd b {
		font-weight: 600;
	}
	.price-slider dd s {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-down);
	}
	.price-slider dd .price-slider__up {
		color: var(--rt-up);
	}
	.price-slider dd .price-slider__down {
		color: var(--rt-down);
	}
	@media (max-width: 767px) {
		.price-slider {
			padding: var(--rt-space-3) var(--rt-space-4);
		}
	}
</style>

<script>
	/**
	 * RealTalk PriceReport — canvas artboard 12 "What did you pay?". What members paid for
	 * landlord services in one zip: a compact zip switch, then each service with its median,
	 * the low–high range on a Wash track with an Ink median dot, the range and how many
	 * reports. One Ink action (radius 40 − its 24px inset) and the source (rule 03).
	 *
	 * zips: [{ id, label }]; prices: [{ label, median, low, high, reports }] (numbers, dollars)
	 */
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';

	let {
		zips = [],
		zip = $bindable(''),
		prices = [],
		actionLabel = 'Add what you paid',
		source = '',
		onaction
	} = $props();

	const money = (v) => `$${v.toLocaleString('en-US')}`;
</script>

<div class="rt-price-report">
	{#if zips.length}
		<SegmentedControl
			label="Zip code"
			size="compact"
			options={zips}
			active={zip}
			onchange={(id) => (zip = id)}
		/>
	{/if}

	<div class="rt-price-report__rows">
		{#each prices as price (price.label)}
			{@const max = price.high * 1.15}
			<div class="rt-price-report__row">
				<div class="rt-price-report__line">
					<span>{price.label}</span><b>{money(price.median)}</b>
				</div>
				<div class="rt-price-report__track" aria-hidden="true">
					<span
						class="rt-price-report__range"
						style:left="{(price.low / max) * 100}%"
						style:width="{((price.high - price.low) / max) * 100}%"
					></span>
					<span class="rt-price-report__median" style:left="{(price.median / max) * 100}%"></span>
				</div>
				<div class="rt-price-report__line rt-price-report__soft">
					<span>{money(price.low)} – {money(price.high)}</span>
					<span>{price.reports} reports</span>
				</div>
			</div>
		{/each}
	</div>

	{#if actionLabel}
		<button type="button" class="rt-price-report__action" onclick={onaction}>{actionLabel}</button>
	{/if}
	{#if source}<span class="rt-price-report__soft rt-price-report__source">{source}</span>{/if}
</div>

<style>
	.rt-price-report {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-price-report__rows {
		display: flex;
		flex-direction: column;
	}
	.rt-price-report__row {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-price-report__line {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-price-report__line b {
		font-weight: 600;
	}
	.rt-price-report__soft {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-price-report__track {
		position: relative;
		height: 6px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-price-report__range {
		position: absolute;
		top: 0;
		height: 6px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-price-report__median {
		position: absolute;
		top: -4px;
		width: 14px;
		height: 14px;
		margin-left: -7px;
		border-radius: 50%;
		background: var(--rt-ink);
		box-shadow: 0 0 0 2px var(--rt-paper);
	}

	/* A full-width action inside the card: radius 40 − its 24px inset. */
	.rt-price-report__action {
		height: 3rem;
		border: 0;
		border-radius: calc(var(--rt-radius-squircle-40) - 1.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-price-report__action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-price-report__source {
		text-align: center;
	}
</style>

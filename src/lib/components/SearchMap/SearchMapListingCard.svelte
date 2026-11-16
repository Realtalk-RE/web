<script>
	/**
	 * RealTalk SearchMapListingCard — the compact card in the SearchMap bottom carousel:
	 * small image, price-cut badge, price (w/ strikethrough), monthly delta, specs. Lives
	 * alongside SearchMap, not reused elsewhere (PropertyCard covers the full-size case).
	 * layout: 'card' (mobile carousel) | 'row' (desktop overlay list — thumb left, text right).
	 */
	let {
		price,
		originalPrice,
		monthlyDelta = '',
		specs = '',
		priceCut = false,
		layout = 'card',
		selected = false,
		onclick
	} = $props();

	let fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString()}` : n);
</script>

<button
	type="button"
	class="rt-search-listing rt-search-listing--{layout}"
	class:rt-search-listing--selected={selected}
	aria-current={selected || undefined}
	{onclick}
>
	<div class="rt-search-listing__media">
		<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			<rect width="200" height="140" fill="var(--rt-wash)" />
			<polygon points="30,100 100,50 170,100" fill="var(--rt-ink-2)" opacity="0.7" />
			<rect x="45" y="100" width="110" height="40" fill="var(--rt-paper)" />
		</svg>
		{#if priceCut}<span class="rt-search-listing__badge">Price cut</span>{/if}
	</div>
	<div class="rt-search-listing__body">
	<div class="rt-search-listing__price">
		<span class="rt-search-listing__price-current">{fmt(price)}</span>
		{#if originalPrice}
			<span class="rt-search-listing__price-original">{fmt(originalPrice)}</span>
		{/if}
		{#if monthlyDelta}<span class="rt-search-listing__delta">{monthlyDelta}</span>{/if}
	</div>
	<p class="rt-search-listing__specs">{specs}</p>
	</div>
</button>

<style>
	.rt-search-listing {
		display: flex;
		flex-direction: column;
		width: 11rem;
		flex-shrink: 0;
		border: none;
		background: transparent;
		padding: 0;
		cursor: pointer;
		text-align: left;
		font-family: var(--rt-font-family);
	}

	.rt-search-listing__media {
		position: relative;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.rt-search-listing__media svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.rt-search-listing__badge {
		position: absolute;
		top: 0.5rem;
		left: 0.5rem;
		padding: 0.1875rem 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		font-weight: 600;
	}

	.rt-search-listing__price {
		display: flex;
		align-items: baseline;
		gap: 0.375rem;
		margin-top: 0.5rem;
		flex-wrap: wrap;
	}
	.rt-search-listing__price-current {
		font-size: var(--rt-body-size);
		font-weight: 700;
		color: var(--rt-ink);
	}
	.rt-search-listing__price-original {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		text-decoration: line-through;
	}
	.rt-search-listing__delta {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-search-listing__specs {
		margin: 0.125rem 0 0;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	/* Row — the desktop overlay list. The whole row is the target; hover/selected use Wash. */
	.rt-search-listing--row {
		flex-direction: row;
		align-items: center;
		gap: 0.875rem;
		width: 100%;
		padding: 0.5rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		transition: background-color 0.15s ease;
	}
	.rt-search-listing--row:hover,
	.rt-search-listing--selected {
		background: var(--rt-wash);
	}
	.rt-search-listing--row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-search-listing--row .rt-search-listing__media {
		width: 7rem;
		flex-shrink: 0;
	}
	.rt-search-listing--row .rt-search-listing__price {
		margin-top: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-search-listing--row .rt-search-listing__media svg {
			transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
		}
		.rt-search-listing--row:hover .rt-search-listing__media svg {
			transform: scale(1.06);
		}
	}
</style>

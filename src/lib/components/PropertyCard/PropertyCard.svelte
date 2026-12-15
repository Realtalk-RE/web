<script>
	import Icon from '../Icon/Icon.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';

	const MAP_STREET_ZOOM = 15;

	let {
		cityLabel = '',
		cityHref = '#',
		image = '',
		imageAlt = '',
		location,
		near = '',
		view = $bindable('photo'),
		price,
		originalPrice,
		specs = '',
		rent,
		costs,
		cashFlow,
		caption = '',
		sourcesHref = '#',
		date = '',
		size = 'default',
		vote
	} = $props();

	const showMap = $derived(view === 'map' || !image);
	const listingHref = $derived(sourcesHref && sourcesHref !== '#' ? sourcesHref : '');
	const camera = $derived(
		location && { ...location, zoom: MAP_STREET_ZOOM, bearing: 0, pitch: 0 }
	);
	const fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-US')}` : n);
	const cashFlowUp = $derived(typeof cashFlow === 'number' && cashFlow >= 0);
	const cashFlowLabel = $derived(
		typeof cashFlow === 'number'
			? `${cashFlow >= 0 ? '+' : '−'}$${Math.abs(cashFlow).toLocaleString('en-US')}`
			: cashFlow
	);
</script>

{#snippet mapOverlay()}
	<span class="rt-property-card__pin">
		<span class="rt-property-card__pin-label">{fmt(price)}</span>
		<span class="rt-property-card__pin-tip"></span>
	</span>
	{#if near}<span class="rt-property-card__near">{near}</span>{/if}
	{#if listingHref}
		<a
			class="rt-property-card__open"
			href={listingHref}
			target="_blank"
			rel="noopener"
			aria-label="Open the listing for {specs}"
		></a>
	{/if}
{/snippet}

<article class="rt-property-card rt-property-card--{size}">
	<div class="rt-property-card__media">
		{#if showMap}
			<div class="rt-property-card__map">
				{#if camera}
					<ImmersiveMap
						{camera}
						globe={false}
						terrain={false}
						interactive={false}
						label="Map showing {specs}"
						children={mapOverlay}
					/>
				{:else}
					<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
						<path
							class="rt-property-card__park"
							d="M262 -10 C 300 60 320 120 410 150 L 410 -10 Z"
						/>
						<path
							class="rt-property-card__water"
							d="M-10 228 C 80 206 150 250 230 232 S 360 196 410 214"
						/>
						<g class="rt-property-card__roads">
							<path
								d="M-10 90H410M-10 170H410M70 -10V310M190 -10V310M310 -10V310"
								stroke-width="10"
							/>
							<path d="M-10 130H410M130 -10V310M250 -10V310" stroke-width="5" />
							<path d="M-10 290 L 410 30" stroke-width="14" />
						</g>
						<g class="rt-property-card__lots">
							<rect x="82" y="102" width="40" height="22" rx="5" />
							<rect x="142" y="140" width="40" height="22" rx="5" />
							<rect x="202" y="102" width="40" height="22" rx="5" />
							<rect x="262" y="180" width="40" height="22" rx="5" />
							<rect x="82" y="180" width="40" height="22" rx="5" />
						</g>
					</svg>
					{@render mapOverlay()}
				{/if}
			</div>
		{:else}
			<img class="rt-property-card__photo" src={image} alt={imageAlt} referrerpolicy="no-referrer" />
		{/if}

		{#if image}
			<div class="rt-property-card__views" role="group" aria-label="View">
				<button type="button" aria-pressed={view === 'photo'} onclick={() => (view = 'photo')}>
					Photo
				</button>
				<button type="button" aria-pressed={view === 'map'} onclick={() => (view = 'map')}>
					Map
				</button>
			</div>
		{/if}
		{#if cityLabel}<a class="rt-property-card__city" href={cityHref}>{cityLabel}</a>{/if}
	</div>

	<div class="rt-property-card__body">
		<div>
			<div class="rt-property-card__price">
				<span class="rt-property-card__price-now">{fmt(price)}</span>
				{#if originalPrice}<s>{fmt(originalPrice)}</s>{/if}
			</div>
			<span class="rt-property-card__specs">{specs}</span>
		</div>

		<div class="rt-property-card__stats">
			<div class="rt-property-card__stat">
				<span>Rent</span><b>{fmt(rent)}</b>
			</div>
			<div class="rt-property-card__stat">
				<span>Costs</span><b>{fmt(costs)}</b>
			</div>
			<div class="rt-property-card__stat">
				<span>Cash flow</span>
				<b class="rt-property-card__cash" class:rt-property-card__cash--up={cashFlowUp}>
					<Icon name={cashFlowUp ? 'trend-up' : 'trend-down'} size={16} />{cashFlowLabel}
				</b>
			</div>
		</div>

		{#if vote}{@render vote()}{/if}
		{#if caption}<span class="rt-property-card__caption">{caption}</span>{/if}
		<a class="rt-property-card__source" href={sourcesHref}>
			Sources{#if date}&nbsp;· {date}{/if}
		</a>
	</div>
</article>

<style>
	.rt-property-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		padding: 0.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-property-card__media {
		position: relative;
	}
	.rt-property-card__photo,
	.rt-property-card__map {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}
	.rt-property-card__map {
		position: relative;
		overflow: hidden;
		background: var(--rt-wash);
	}
	.rt-property-card__map > svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.rt-property-card__map :global(.rt-immersive-map) {
		position: absolute;
		inset: 0;
		min-height: 0;
	}
	.rt-property-card__open {
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.rt-property-card__open:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}
	.rt-property-card__park {
		fill: var(--rt-up);
		fill-opacity: 0.18;
	}
	.rt-property-card__water {
		fill: none;
		stroke: var(--rt-blue);
		stroke-opacity: 0.28;
		stroke-width: 10;
		stroke-linecap: round;
	}
	.rt-property-card__roads {
		fill: none;
		stroke: var(--rt-paper);
		stroke-linecap: round;
	}
	.rt-property-card__lots {
		fill: var(--rt-line);
	}

	.rt-property-card__pin {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		filter: drop-shadow(0 2px 5px color-mix(in srgb, var(--rt-ink) 24%, transparent));
	}
	.rt-property-card__pin-label {
		height: 2rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}
	.rt-property-card__pin-tip {
		width: 0.625rem;
		height: 0.625rem;
		margin-top: -0.3125rem;
		transform: rotate(45deg);
		background: var(--rt-ink);
	}

	.rt-property-card__near,
	.rt-property-card__views,
	.rt-property-card__city {
		position: absolute;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		font-size: var(--rt-meta-size);
	}
	.rt-property-card__near {
		left: 0.75rem;
		bottom: 0.75rem;
		height: 1.75rem;
		padding: 0 0.75rem;
		line-height: 1.75rem;
		color: var(--rt-ink-2);
	}
	.rt-property-card__views {
		top: 0.75rem;
		right: 0.75rem;
		display: flex;
		padding: var(--rt-space-1);
	}
	.rt-property-card__views button {
		height: 1.625rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-property-card__views button[aria-pressed='true'] {
		background: var(--rt-line);
	}
	.rt-property-card__city {
		top: 0.75rem;
		left: 0.75rem;
		height: 2rem;
		padding: 0 var(--rt-space-4);
		line-height: var(--rt-title-line);
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: none;
	}
	.rt-property-card__views button:focus-visible,
	.rt-property-card__city:focus-visible,
	.rt-property-card__source:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-property-card__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem 0.75rem 0.75rem;
	}
	.rt-property-card__price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem;
	}
	.rt-property-card__price-now {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-property-card__price s {
		color: var(--rt-ink-2);
	}
	.rt-property-card__specs {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-property-card__stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		padding: 0.75rem 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-property-card__stat {
		display: flex;
		flex-direction: column;
		padding: 0 1rem;
	}
	.rt-property-card__stat + .rt-property-card__stat {
		border-left: 1px solid var(--rt-line);
	}
	.rt-property-card__stat span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-property-card__stat b {
		font-weight: 600;
	}
	.rt-property-card__cash {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		white-space: nowrap;
	}
	.rt-property-card__cash--up {
		color: var(--rt-up);
	}

	.rt-property-card__caption {
		color: var(--rt-ink-2);
	}
	.rt-property-card__source {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	.rt-property-card--compact {
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-squircle-24);
	}
	.rt-property-card--compact .rt-property-card__photo,
	.rt-property-card--compact .rt-property-card__map {
		aspect-ratio: 16 / 9;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.375rem);
	}
	.rt-property-card--compact .rt-property-card__body {
		gap: 0.5rem;
		padding: 0.75rem 0.5rem 0.5rem;
	}
	.rt-property-card--compact .rt-property-card__price-now {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-property-card--compact .rt-property-card__stats {
		padding: 0.5rem 0;
	}
	.rt-property-card--compact .rt-property-card__stat {
		padding: 0 0.75rem;
	}
	.rt-property-card--compact .rt-property-card__city {
		top: 0.5rem;
		left: 0.5rem;
		height: 1.75rem;
		padding: 0 0.75rem;
		line-height: 1.75rem;
	}
	.rt-property-card--compact .rt-property-card__views {
		top: 0.5rem;
		right: 0.5rem;
	}
	.rt-property-card--compact .rt-property-card__near {
		left: 0.5rem;
		bottom: 0.5rem;
	}
	@media (min-width: 40rem) {
		.rt-property-card--compact {
			flex-direction: row;
			align-items: stretch;
		}
		.rt-property-card--compact .rt-property-card__media {
			flex: 0 0 36%;
		}
		.rt-property-card--compact .rt-property-card__photo,
		.rt-property-card--compact .rt-property-card__map {
			height: 100%;
			min-height: 10rem;
			aspect-ratio: auto;
		}
		.rt-property-card--compact .rt-property-card__body {
			flex: 1 1 auto;
			min-width: 0;
			justify-content: center;
			padding: 0.5rem 0.75rem;
		}
	}

	@media (max-width: 767px) {
		.rt-property-card:not(.rt-property-card--compact) {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
		.rt-property-card:not(.rt-property-card--compact) .rt-property-card__photo,
		.rt-property-card:not(.rt-property-card--compact) .rt-property-card__map {
			border-radius: calc(calc(var(--rt-radius-squircle-24) - 1rem) - 0.25rem);
		}
	}
</style>

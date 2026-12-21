<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Surface from '../Surface/Surface.svelte';
	import Icon from '../Icon/Icon.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';

	const MAP_STREET_ZOOM = 15;
	const MAP_CITY_ZOOM = 11;
	const STAT_LABELS = { rent: 'Rent', costs: 'Costs', cashFlow: 'Cash flow' };

	let {
		cityLabel = '',
		cityHref = '',
		image = '',
		imageAlt = '',
		location,
		approximate = false,
		near = '',
		view = $bindable('photo'),
		price,
		originalPrice,
		specs = '',
		rent,
		costs,
		cashFlow,
		caption = '',
		sourcesHref = '',
		date = '',
		size = 'default',
		loading = false,
		vote
	} = $props();

	const showMap = $derived(!!location && (view === 'map' || !image));
	const camera = $derived(
		location && {
			...location,
			zoom: approximate ? MAP_CITY_ZOOM : MAP_STREET_ZOOM,
			bearing: 0,
			pitch: 0
		}
	);
	const fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-US')}` : n);
	const cashFlowUp = $derived(typeof cashFlow === 'number' && cashFlow >= 0);
	const cashFlowLabel = $derived(
		typeof cashFlow === 'number'
			? `${cashFlow >= 0 ? '+' : '−'}$${Math.abs(cashFlow).toLocaleString('en-US')}`
			: cashFlow
	);
	const isKnown = (value) => value !== undefined && value !== null && value !== '';
	const stats = $derived(
		loading
			? size === 'compact'
				? ['rent']
				: ['rent', 'costs', 'cashFlow']
			: Object.entries({ rent, costs, cashFlow })
					.filter(([, value]) => isKnown(value))
					.map(([key]) => key)
	);
</script>

{#snippet mapOverlay()}
	<span class="rt-property-card__pin" class:rt-property-card__pin--area={approximate}>
		<span class="rt-property-card__pin-label">{fmt(price)}</span>
		{#if !approximate}<span class="rt-property-card__pin-tip"></span>{/if}
	</span>
	{#if near && !approximate}<span class="rt-property-card__near">{near}</span>{/if}
	{#if sourcesHref}
		<a
			class="rt-property-card__open"
			href={sourcesHref}
			target="_blank"
			rel="noopener"
			aria-label="Open the listing for {specs}"
		></a>
	{/if}
{/snippet}

<Surface padded={false} fill>
<article class="rt-property-card rt-property-card--{size}">
	<div class="rt-property-card__media">
		{#if loading}
			<span class="rt-property-card__photo"><Skeleton kind="block" /></span>
		{:else if showMap}
			<div class="rt-property-card__map">
				<ImmersiveMap
					{camera}
					globe={false}
					terrain={false}
					interactive={false}
					label={approximate ? `Map of ${cityLabel}` : `Map showing ${specs}`}
					children={mapOverlay}
				/>
			</div>
		{:else if image}
			<img class="rt-property-card__photo" src={image} alt={imageAlt} referrerpolicy="no-referrer" />
		{:else}
			<span class="rt-property-card__photo rt-property-card__photo--empty"><Icon name="home" size={24} /></span>
		{/if}

		{#if image && location}
			<div class="rt-property-card__views" role="group" aria-label="View">
				<button type="button" aria-pressed={view === 'photo'} onclick={() => (view = 'photo')}>
					Photo
				</button>
				<button type="button" aria-pressed={view === 'map'} onclick={() => (view = 'map')}>
					Map
				</button>
			</div>
		{/if}
		{#if cityLabel}
			<svelte:element
				this={cityHref ? 'a' : 'span'}
				class="rt-property-card__city"
				href={cityHref || undefined}
			>{cityLabel}</svelte:element>
		{/if}
	</div>

	<div class="rt-property-card__body">
		<div>
			<div class="rt-property-card__price">
				<span class="rt-property-card__price-now">{#if loading}<Skeleton width="8rem" />{:else}{fmt(price)}{/if}</span>
				{#if originalPrice}<s>{fmt(originalPrice)}</s>{/if}
			</div>
			<span class="rt-property-card__specs">{#if loading}<Skeleton width="12rem" />{:else}{specs}{/if}</span>
		</div>

		{#if stats.length}
			<div class="rt-property-card__stats" style:--stat-count={stats.length}>
				{#each stats as stat (stat)}
					<div class="rt-property-card__stat">
						<span>{STAT_LABELS[stat]}</span>
						{#if loading}
							<b><Skeleton width="3.5rem" /></b>
						{:else if stat === 'cashFlow'}
							<b class="rt-property-card__cash" class:rt-property-card__cash--up={cashFlowUp}>
								<Icon name={cashFlowUp ? 'trend-up' : 'trend-down'} size={16} />{cashFlowLabel}
							</b>
						{:else}
							<b>{fmt(stat === 'rent' ? rent : costs)}</b>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		{#if vote}{@render vote()}{/if}
		{#if loading && size === 'compact'}
			<span class="rt-property-card__caption"><Skeleton width="8rem" /></span>
		{:else if caption}<span class="rt-property-card__caption">{caption}</span>{/if}
		{#if loading && size === 'compact'}
			<span class="rt-property-card__source"><Skeleton width="7rem" /></span>
		{:else if sourcesHref}
			<a class="rt-property-card__source" href={sourcesHref} target="_blank" rel="noopener">
				Sources{#if date}&nbsp;· {date}{/if}
			</a>
		{/if}
	</div>
</article>
</Surface>

<style>
	.rt-property-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		padding: 0.5rem;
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
		border-radius: calc(var(--rt-radius-card) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}
	.rt-property-card__map {
		position: relative;
		overflow: hidden;
		background: var(--rt-wash);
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
	.rt-property-card__photo--empty {
		display: grid;
		place-items: center;
		background: var(--rt-wash);
		color: var(--rt-ink-2);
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
	.rt-property-card__pin--area {
		transform: translate(-50%, -50%);
	}
	.rt-property-card__pin-label {
		display: flex;
		align-items: center;
		height: 2rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
		display: flex;
		align-items: center;
		height: 2.125rem;
		padding: 0 var(--rt-space-4);
		line-height: var(--rt-meta-line);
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
		grid-template-columns: repeat(var(--stat-count, 3), minmax(0, 1fr));
	}
	.rt-property-card__stat {
		display: flex;
		flex-direction: column;
		padding: 0 1rem;
	}
	.rt-property-card__stat:first-child {
		padding-left: 0;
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
	.rt-property-card--compact .rt-property-card__stat:not(:first-child) {
		padding: 0 0.75rem;
	}
	.rt-property-card--compact .rt-property-card__city {
		top: 0.5rem;
		left: 0.5rem;
		padding: 0 0.75rem;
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
</style>

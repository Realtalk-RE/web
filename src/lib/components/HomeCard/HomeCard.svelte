<script>
	import Icon from '../Icon/Icon.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';

	const MAP_ZOOM = 15;

	let {
		href = '',
		price,
		originalPrice,
		badge = '',
		facts = '',
		place = '',
		rent,
		image = '',
		imageAlt = '',
		location,
		selected = false,
		saved = false,
		onsave,
		loading = false,
		vote
	} = $props();

	const fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-US')}` : n);
	const where = $derived([place, rent ? `Rents for ${fmt(rent)}` : ''].filter(Boolean).join(' · '));
	const name = $derived([fmt(price), facts, place].filter(Boolean).join(', '));
</script>

<article class="rt-home-card" class:rt-home-card--selected={selected}>
	<div class="rt-home-card__media">
		{#if loading}
			<Skeleton kind="block" />
		{:else if image}
			<img src={image} alt={imageAlt} loading="lazy" referrerpolicy="no-referrer" />
		{:else if location}
			<div class="rt-home-card__map">
				<ImmersiveMap
					camera={{ ...location, zoom: MAP_ZOOM, bearing: 0, pitch: 0 }}
					globe={false}
					terrain={false}
					interactive={false}
					label="Map of {name}"
				/>
			</div>
		{:else}
			<span class="rt-home-card__empty"><Icon name="home" size={32} /></span>
		{/if}
		{#if badge}<span class="rt-home-card__badge">{badge}</span>{/if}
	</div>

	<div class="rt-home-card__body">
		<p class="rt-home-card__price">
			{#if loading}
				<Skeleton width="7rem" />
			{:else if href}
				<a class="rt-home-card__link" {href} aria-label={name}>{fmt(price)}</a>
			{:else}
				{fmt(price)}
			{/if}
			{#if originalPrice}<s>{fmt(originalPrice)}</s>{/if}
		</p>
		<p class="rt-home-card__line">{#if loading}<Skeleton width="11rem" />{:else}{facts}{/if}</p>
		<p class="rt-home-card__line">{#if loading}<Skeleton width="9rem" />{:else}{where}{/if}</p>
		{#if vote}<div class="rt-home-card__vote">{@render vote()}</div>{/if}
	</div>

	{#if onsave && !loading}
		<button
			type="button"
			class="rt-home-card__save"
			class:rt-home-card__save--plain={!image}
			class:rt-home-card__save--on={saved}
			aria-pressed={saved}
			aria-label={saved ? 'Remove from your wishlist' : 'Save to your wishlist'}
			onclick={() => onsave(!saved)}
		>
			<Icon name="heart" size={24} weight={saved ? 'fill' : 'bold'} />
		</button>
	{/if}
</article>

<style>
	.rt-home-card {
		position: relative;
		width: 100%;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-home-card__media {
		position: relative;
		aspect-ratio: 4 / 3;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		overflow: hidden;
	}
	.rt-home-card__media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-home-card__map {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.rt-home-card__empty {
		display: grid;
		place-items: center;
		height: 100%;
		color: var(--rt-ink-2);
	}
	.rt-home-card--selected .rt-home-card__media {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-home-card__badge {
		position: absolute;
		top: var(--rt-space-3);
		left: var(--rt-space-3);
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}

	.rt-home-card__body {
		padding-top: var(--rt-space-3);
	}
	.rt-home-card__price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--rt-space-2);
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-home-card__price s {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.rt-home-card__link {
		color: inherit;
		text-decoration: none;
	}
	.rt-home-card__link::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-home-card__link:focus-visible {
		outline: none;
	}
	.rt-home-card__link:focus-visible::after {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-home-card__line {
		margin: 0;
		min-height: 1lh;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-home-card__vote {
		position: relative;
		z-index: var(--rt-z-raised);
		margin-top: var(--rt-space-3);
	}

	.rt-home-card__save {
		position: absolute;
		top: var(--rt-space-1);
		right: var(--rt-space-1);
		z-index: var(--rt-z-raised);
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-on-cta);
		cursor: pointer;
	}
	.rt-home-card__save--plain {
		color: var(--rt-ink);
	}
	.rt-home-card__save--on {
		color: var(--rt-error);
	}
	.rt-home-card__save:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>

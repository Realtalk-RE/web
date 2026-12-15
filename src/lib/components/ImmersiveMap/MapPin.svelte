<script>
	import Icon from '../Icon/Icon.svelte';
	import Landmark from '../Landmark/Landmark.svelte';
	/**
	 * RealTalk MapPin — the marker ImmersiveMap draws over a place: a price pill (paper at
	 * rest, ink when selected) with an optional bold trend icon for a price cut or rise, or a
	 * round house pin. Its tip sits on the marker's point, so it stands above the place.
	 *
	 * variant: 'price' | 'house'
	 * direction: 'up' | 'down' | undefined (price only)
	 * lift: extra px between a price pill's tip and its point (to clear a house pin under it)
	 */
	let {
		variant = 'price',
		label = '',
		direction,
		selected = false,
		lift = 0,
		labeled = false,
		glyph = '',
		tone = 'blue',
		ariaLabel,
		onclick
	} = $props();
</script>

<button
	type="button"
	class="rt-map-pin rt-map-pin--{variant} rt-map-pin--tone-{tone}"
	class:rt-map-pin--selected={selected}
	style:--lift="{lift}px"
	aria-pressed={selected}
	title={variant === 'metro' ? label : undefined}
	aria-label={ariaLabel ??
		(variant === 'metro'
			? `Open ${label}`
			: variant === 'house'
			? 'View home'
			: `${label}${direction === 'down' ? ', price cut' : direction === 'up' ? ', price up' : ''}`)}
	{onclick}
>
	{#if variant === 'metro'}
		<span class="rt-map-pin__dot" aria-hidden="true">
			{#if glyph}<Landmark name={glyph} size={20} />{/if}
		</span>
		{#if labeled}<span class="rt-map-pin__name">{label}</span>{/if}
	{:else if variant === 'house'}
		<Icon name="home" size={16} weight="bold" />
	{:else}
		{#if direction === 'down'}
			<Icon name="trend-down" size={14} weight="bold" />
		{:else if direction === 'up'}
			<Icon name="trend-up" size={14} weight="bold" />
		{/if}
		<span>{label}</span>
	{/if}
</button>

<style>
	.rt-map-pin {
		position: absolute;
		left: 0;
		top: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		border: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		cursor: pointer;
		box-shadow: var(--rt-shadow-lift);
		transition:
			background-color var(--rt-motion-press) ease-out,
			color 120ms ease-out;
	}

	.rt-map-pin--price {
		transform: translate(-50%, calc(-100% - 6px - var(--lift, 0px)));
		height: 2rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
	}

	.rt-map-pin--house {
		transform: translate(-50%, -50%);
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-map-pin--tone-blue {
		--pin-tone: var(--rt-blue);
	}
	.rt-map-pin--tone-green {
		--pin-tone: var(--rt-up);
	}
	.rt-map-pin--tone-gold {
		--pin-tone: var(--rt-gold-3);
	}
	.rt-map-pin--tone-red {
		--pin-tone: var(--rt-error);
	}
	.rt-map-pin--tone-ink {
		--pin-tone: var(--rt-ink-2);
	}

	.rt-map-pin--metro {
		transform: translate(-50%, -50%);
		gap: var(--rt-space-2);
		padding: 0;
		background: transparent;
		color: var(--pin-tone);
		box-shadow: none;
	}
	.rt-map-pin__dot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: none;
		width: 2rem;
		height: 2rem;
		box-sizing: border-box;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--pin-tone) 14%, var(--rt-paper));
		border: 2px solid var(--pin-tone);
		box-shadow: var(--rt-shadow-lift);
		transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.rt-map-pin--metro:hover .rt-map-pin__dot,
	.rt-map-pin--metro:focus-visible .rt-map-pin__dot {
		transform: scale(1.18);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-map-pin--metro:hover .rt-map-pin__dot,
		.rt-map-pin--metro:focus-visible .rt-map-pin__dot {
			animation: rt-map-pin-boop var(--rt-motion-slow) ease-out;
		}
		.rt-map-pin--metro:hover :global(.rt-landmark__path),
		.rt-map-pin--metro:focus-visible :global(.rt-landmark__path) {
			animation: rt-landmark-redraw var(--rt-motion-slow) var(--rt-motion-ease) both;
			animation-delay: calc(var(--i) * 45ms);
		}
	}

	@keyframes rt-map-pin-boop {
		30% {
			transform: scale(1.3, 0.85);
		}
		60% {
			transform: scale(0.92, 1.12);
		}
	}
	@keyframes -global-rt-landmark-redraw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	.rt-map-pin__name {
		position: absolute;
		left: calc(100% + 0.25rem);
		padding: 0.125rem 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-map-pin--selected {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.rt-map-pin--house.rt-map-pin--selected {
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow:
			inset 0 0 0 2px var(--rt-ink),
			var(--rt-shadow-lift);
	}

	.rt-map-pin:focus-visible {
		outline: 2px solid var(--rt-blue);
		outline-offset: 2px;
	}
</style>

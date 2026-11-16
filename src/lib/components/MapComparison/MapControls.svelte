<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk MapControls — the vertical control stack on the right edge of a map: a
	 * layers/locate pill (shown when either handler is given), a zoom pill, a tilt toggle
	 * (shown when `ontilt` is given) and a compass that turns with the map's bearing.
	 * Icons are Phosphor, via Icon.
	 *
	 * bearing: radians, clockwise from north — turns the compass needle
	 * pitched: whether the map is tilted — sets the tilt button's pressed state
	 * oncompare: shows a Compare button (scales icon) at the top of the stack — the desktop
	 *            SearchMap's way into Map tools (layers + comparison, artboard 07). It takes
	 *            the layers button's place there. compareOpen sets its pressed state.
	 *            Web only for now.
	 */
	let {
		oncompare,
		compareOpen = false,
		onlayers,
		onlocate,
		onzoomin,
		onzoomout,
		oncompass,
		ontilt,
		bearing = 0,
		pitched = false
	} = $props();
</script>

<div class="rt-map-controls">
	{#if oncompare}
		<button
			type="button"
			class="rt-map-controls__round"
			onclick={oncompare}
			aria-label="Compare"
			aria-pressed={compareOpen}
			title="Compare"
		>
			<Icon name="scale" size={18} />
		</button>
	{/if}

	{#if onlayers || onlocate}
		<div class="rt-map-controls__pill">
			{#if onlayers}
				<button type="button" onclick={onlayers} aria-label="Map layers">
					<Icon name="layers" size={18} />
				</button>
			{/if}
			{#if onlayers && onlocate}<span class="rt-map-controls__divider"></span>{/if}
			{#if onlocate}
				<button type="button" onclick={onlocate} aria-label="Back to the start">
					<Icon name="navigation" size={18} />
				</button>
			{/if}
		</div>
	{/if}

	<div class="rt-map-controls__pill">
		<button type="button" onclick={onzoomin} aria-label="Zoom in">
			<Icon name="plus" size={18} />
		</button>
		<span class="rt-map-controls__divider"></span>
		<button type="button" onclick={onzoomout} aria-label="Zoom out">
			<Icon name="minus" size={18} />
		</button>
	</div>

	{#if ontilt}
		<button
			type="button"
			class="rt-map-controls__round"
			onclick={ontilt}
			aria-label={pitched ? 'Look straight down' : 'Tilt the map'}
			aria-pressed={pitched}
		>
			<Icon name={pitched ? 'grid' : 'perspective'} size={18} />
		</button>
	{/if}

	<button type="button" class="rt-map-controls__round" onclick={oncompass} aria-label="Reset north">
		<svg
			viewBox="0 0 24 24"
			width="18"
			height="18"
			aria-hidden="true"
			style:transform="rotate({-bearing}rad)"
			class="rt-map-controls__needle"
		>
			<path d="M12 3 15.5 12 12 21 8.5 12Z" />
			<path d="M8.5 12h7" />
			<path class="rt-map-controls__north" d="M12 3 15.5 12h-7Z" />
		</svg>
	</button>
</div>

<style>
	.rt-map-controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}

	.rt-map-controls svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.rt-map-controls__pill {
		display: flex;
		flex-direction: column;
		align-items: center;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}

	.rt-map-controls__pill button,
	.rt-map-controls__round {
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: transparent;
		color: var(--rt-ink);
		cursor: pointer;
	}
	.rt-map-controls button:focus-visible {
		outline: 2px solid var(--rt-blue);
		outline-offset: -2px;
	}

	.rt-map-controls__divider {
		width: 1.5rem;
		height: 1px;
		background: var(--rt-line);
	}

	.rt-map-controls__round {
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-map-controls__round[aria-pressed='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-map-controls__needle {
		transition: transform 80ms linear;
	}
	.rt-map-controls svg .rt-map-controls__north {
		fill: var(--rt-error);
		stroke: var(--rt-error);
	}
</style>

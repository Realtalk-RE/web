<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk AdCard — canvas artboard 05 "Ads". A Squircle 40 card outlined in Line (never
	 * Lift — ads don't float above content), 12px inset. A 16:9 media (a photo, or up to two
	 * icon tiles on Wash), an optional "Sponsored · …" label, the headline in Title, an optional
	 * line, and one full-width action. Sponsored actions are the screen's one cta; house
	 * promos use the quiet outlined action.
	 *
	 * tiles: [{ icon, tone: 'up' | 'ink' }]
	 */
	let {
		image = '',
		imageAlt = '',
		tiles = [],
		sponsor = '', // e.g. 'Lender' → "Sponsored · Lender"
		title = '',
		body = '',
		actionLabel = '',
		onaction
	} = $props();
</script>

<article class="rt-ad">
	{#if image}
		<img class="rt-ad__media" src={image} alt={imageAlt} />
	{:else if tiles.length}
		<div class="rt-ad__media rt-ad__tiles">
			{#each tiles as tile, i (i)}
				<span class="rt-ad__tile rt-ad__tile--{tile.tone ?? 'up'}">
					<Icon name={tile.icon} size={44} stroke={1.5} />
				</span>
			{/each}
		</div>
	{/if}
	<div class="rt-ad__body">
		<div class="rt-ad__words">
			{#if sponsor}<span class="rt-ad__sponsor">Sponsored · {sponsor}</span>{/if}
			<span class="rt-ad__title">{title}</span>
			{#if body}<span class="rt-ad__text">{body}</span>{/if}
		</div>
		{#if actionLabel}
			<button
				type="button"
				class="rt-ad__action"
				class:rt-ad__action--cta={!!sponsor}
				onclick={onaction}
			>
				{actionLabel}
			</button>
		{/if}
	</div>
</article>

<style>
	.rt-ad {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		padding: 0.75rem;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	/* Media radius = card radius − its 12px inset. */
	.rt-ad__media {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.75rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-ad__tiles {
		background: var(--rt-wash);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.rt-ad__tile {
		width: 6rem;
		height: 6rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-ad__tile--up {
		background: var(--rt-paper);
		color: var(--rt-up);
	}
	.rt-ad__tile--ink {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-ad__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1rem 0.5rem 0.25rem;
	}
	.rt-ad__words {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-ad__sponsor {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-ad__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-ad__text {
		color: var(--rt-ink-2);
	}

	/* A full-width button in a card takes a squircle, not a pill (shape rule). */
	.rt-ad__action {
		height: 3rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-ad__action--cta {
		background: var(--rt-cta);
		box-shadow: none;
		color: var(--rt-on-cta);
	}
	.rt-ad__action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

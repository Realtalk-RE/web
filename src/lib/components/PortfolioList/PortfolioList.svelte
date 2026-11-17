<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk PortfolioList — canvas artboard 05 "Profile". A person's properties: each row
	 * is a 72px photo in a 4px Paper frame on Raise, the name in Title with its city in Ink 2,
	 * and an arrow. Rows split by Line. "Add a property" closes the list.
	 *
	 * properties: [{ id, image, title, city, href, value?, tone?: 'up' }] — value is the
	 * monthly cash flow on the profile's Doors tab (rule 02: up is green).
	 * size: thumbnail edge, 72 (default) or 64 (Doors tab).
	 */
	let { properties = [], addLabel = 'Add a property', addHref = '#', size = 72, onadd } = $props();
</script>

<div class="rt-portfolio" style:--rt-thumb="{size / 16}rem">
	{#each properties as property (property.id ?? property.title)}
		<a class="rt-portfolio__row" href={property.href ?? '#'}>
			<span class="rt-portfolio__thumb"><img src={property.image} alt="" /></span>
			<span class="rt-portfolio__words">
				<b>{property.title}</b>
				<span>{property.city}</span>
			</span>
			{#if property.value}
				<b class="rt-portfolio__value" class:rt-portfolio__value--up={property.tone === 'up'}>
					{property.value}
				</b>
			{/if}
			<span class="rt-portfolio__arrow"><Icon name="arrow-right" size={20} /></span>
		</a>
	{/each}
	{#if addLabel}
		<a
			class="rt-portfolio__row rt-portfolio__row--add"
			href={addHref}
			onclick={(e) => onadd && (e.preventDefault(), onadd())}
		>
			<span class="rt-portfolio__add"><Icon name="plus" size={24} /></span>
			<span class="rt-portfolio__words"><b>{addLabel}</b></span>
		</a>
	{/if}
</div>

<style>
	.rt-portfolio {
		display: flex;
		flex-direction: column;
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
		border-top: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-portfolio__row {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		padding: 1.25rem var(--rt-container-inset, 0rem);
		border-bottom: 1px solid var(--rt-line);
		color: inherit;
		text-decoration: none;
	}
	.rt-portfolio__row--add {
		border-bottom: 0;
	}
	.rt-portfolio__row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	/* Frame radius = photo radius (24) + its 4px frame. */
	.rt-portfolio__thumb {
		flex: none;
		padding: 0.25rem;
		background: var(--rt-paper);
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-portfolio__thumb img {
		display: block;
		width: var(--rt-thumb);
		height: var(--rt-thumb);
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-portfolio__add {
		flex: none;
		width: 5rem;
		height: 5rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-portfolio__words {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-portfolio__words b {
		font-weight: var(--rt-title-weight);
	}
	.rt-portfolio__words span {
		color: var(--rt-ink-2);
	}
	.rt-portfolio__value {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.rt-portfolio__value--up {
		color: var(--rt-up);
	}
	.rt-portfolio__arrow {
		display: flex;
		color: var(--rt-ink-2);
	}
</style>

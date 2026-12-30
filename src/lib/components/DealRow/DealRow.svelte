<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		title = '',
		sub = '',
		image = '',
		facts = [],
		level = 2,
		open = false,
		ontoggle,
		children
	} = $props();

	const id = $props.id();
	let brokenImage = $state('');
</script>

<article class="rt-deal-row" class:rt-deal-row--toggles={ontoggle}>
	<div class="rt-deal-row__head">
		<div class="rt-deal-row__photo">
			{#if image && image !== brokenImage}
				<img
					src={image}
					alt="Photo of {title}"
					referrerpolicy="no-referrer"
					onerror={() => (brokenImage = image)}
				/>
			{:else}
				<Icon name="home" size={24} />
			{/if}
		</div>
		<div class="rt-deal-row__name">
			<svelte:element this={`h${level}`} class="rt-deal-row__title">
				{#if ontoggle}
					<button type="button" aria-expanded={open} aria-controls={id} onclick={() => ontoggle()}
						>{title}</button
					>
				{:else}{title}{/if}
			</svelte:element>
			{#if sub}<span>{sub}</span>{/if}
		</div>
		<dl class="rt-deal-row__facts">
			{#each facts as fact, i (i)}
				<div>
					<dt>{fact.label}</dt>
					<dd class:rt-deal-row__up={fact.up} class:rt-deal-row__empty={fact.empty}>{fact.value}</dd>
				</div>
			{/each}
		</dl>
		{#if ontoggle}
			<span class="rt-deal-row__chevron" class:rt-deal-row__chevron--open={open}>
				<Icon name="chevron-down" size={16} />
			</span>
		{/if}
	</div>
	<div {id} class="rt-deal-row__more" hidden={!!ontoggle && !open}>
		{#if !ontoggle || open}{@render children?.()}{/if}
	</div>
</article>

<style>
	.rt-deal-row {
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		color: var(--rt-ink-2);
	}
	.rt-deal-row__head {
		position: relative;
		display: grid;
		grid-template-columns: 4rem minmax(0, 3fr) minmax(0, 6fr) var(--rt-space-5);
		align-items: center;
		column-gap: var(--rt-space-4);
	}
	.rt-deal-row__photo {
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-deal-row__photo img {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
	}
	.rt-deal-row__name {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-deal-row__title {
		margin: 0;
		font-size: var(--rt-h6-size);
		line-height: var(--rt-h6-line);
		font-weight: var(--rt-h6-weight);
		letter-spacing: var(--rt-h6-tracking);
		color: var(--rt-ink);
		overflow-wrap: anywhere;
	}
	.rt-deal-row__title button {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: start;
		cursor: pointer;
	}
	.rt-deal-row__title button::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-deal-row__title button:focus-visible {
		outline: none;
	}
	.rt-deal-row__title button:focus-visible::after {
		outline: var(--rt-focus-ring);
		outline-offset: 0;
	}
	.rt-deal-row__facts {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
	}
	.rt-deal-row__facts dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-deal-row__facts dd {
		margin: 0;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
		overflow-wrap: anywhere;
	}
	.rt-deal-row__facts .rt-deal-row__up {
		color: var(--rt-up);
	}
	.rt-deal-row__facts .rt-deal-row__empty {
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.rt-deal-row__chevron {
		display: grid;
		place-items: center;
		color: var(--rt-ink);
		transition: rotate var(--rt-motion) ease-out;
	}
	.rt-deal-row__chevron--open {
		rotate: 180deg;
	}
	@media (hover: hover) {
		.rt-deal-row--toggles .rt-deal-row__head:hover .rt-deal-row__chevron {
			color: var(--rt-blue);
		}
	}
	.rt-deal-row__more:not([hidden]) {
		padding: var(--rt-space-4) 0 var(--rt-space-2);
	}
	.rt-deal-row__more:empty {
		display: none;
	}

	@media (max-width: 52rem) {
		.rt-deal-row__head {
			grid-template-columns: 4rem minmax(0, 1fr) var(--rt-space-5);
			row-gap: var(--rt-space-3);
		}
		.rt-deal-row__chevron {
			grid-area: 1 / 3;
		}
		.rt-deal-row__facts {
			grid-column: 1 / -1;
			gap: var(--rt-space-3);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-deal-row__chevron {
			transition: none;
		}
	}
</style>

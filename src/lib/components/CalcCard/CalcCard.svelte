<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		tone = 'paper',
		label = '',
		value = '',
		unit = '',
		chip = '',
		chipTone = 'up',
		note = '',
		hero = false,
		openLabel = '',
		onopen,
		children
	} = $props();
</script>

<article class="rt-calc-card rt-calc-card--{tone}">
	<header class="rt-calc-card__head">
		<span class="rt-calc-card__label">{label}</span>
		{#if onopen}
			<button
				type="button"
				class="rt-calc-card__open"
				aria-label={openLabel || `Open the ${label} receipt`}
				onclick={() => onopen()}
			>
				<span class="rt-calc-card__arrow"><Icon name="arrow-right" size={18} /></span>
			</button>
		{/if}
	</header>
	{#if value}
		<p class="rt-calc-card__value" class:rt-calc-card__value--hero={hero}>
			{value}{#if unit}<small>{unit}</small>{/if}
		</p>
	{/if}
	{#if chip || note}
		<div class="rt-calc-card__chips">
			{#if chip}<span class="rt-calc-chip rt-calc-chip--{chipTone}">{chip}</span>{/if}
			{#if note}<span class="rt-calc-card__note">{note}</span>{/if}
		</div>
	{/if}
	{#if children}
		<div class="rt-calc-card__body">{@render children()}</div>
	{/if}
</article>

<style>
	.rt-calc-card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		height: 100%;
		min-width: 0;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-card-edge);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.rt-calc-card--blue,
	.rt-calc-card--up {
		box-shadow: none;
		color: var(--rt-on-cta);
	}
	.rt-calc-card--blue {
		background: var(--rt-cta);
	}
	.rt-calc-card--up {
		background: var(--rt-card-up);
	}
	.rt-calc-card__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.rt-calc-card__label {
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-body-weight);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-calc-card--blue .rt-calc-card__label,
	.rt-calc-card--up .rt-calc-card__label {
		color: inherit;
		font-weight: 600;
	}
	.rt-calc-card__open {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		cursor: pointer;
		transition:
			background-color var(--rt-motion) var(--rt-motion-ease),
			translate var(--rt-motion-press) var(--rt-motion-ease);
	}
	.rt-calc-card__arrow {
		display: inline-grid;
		rotate: -45deg;
		transition: rotate var(--rt-motion) var(--rt-motion-ease);
	}
	@media (hover: hover) {
		.rt-calc-card__open:hover .rt-calc-card__arrow {
			rotate: -30deg;
		}
	}
	.rt-calc-card__open:active {
		translate: 0 1px;
	}
	.rt-calc-card__open:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-calc-card--blue .rt-calc-card__open,
	.rt-calc-card--up .rt-calc-card__open {
		background: color-mix(in srgb, var(--rt-on-cta) 18%, transparent);
		color: var(--rt-on-cta);
	}
	.rt-calc-card__value {
		margin: 0;
		font-size: var(--rt-value-size);
		line-height: var(--rt-value-line);
		font-weight: 600;
		letter-spacing: var(--rt-value-tracking);
	}
	.rt-calc-card__value--hero {
		font-size: var(--rt-hero-size);
		line-height: var(--rt-hero-line);
	}
	.rt-calc-card__value small {
		margin-inline-start: var(--rt-space-1);
		color: var(--rt-ink-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-body-weight);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-calc-card--blue small,
	.rt-calc-card--up small {
		color: color-mix(in srgb, var(--rt-on-cta) 86%, transparent);
	}
	.rt-calc-card__chips {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.rt-calc-card__note {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-calc-card--blue .rt-calc-card__note,
	.rt-calc-card--up .rt-calc-card__note {
		color: color-mix(in srgb, var(--rt-on-cta) 86%, transparent);
	}
	.rt-calc-card__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		margin-top: auto;
	}
	.rt-calc-chip {
		display: inline-flex;
		align-items: center;
		height: 1.75rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		white-space: nowrap;
	}
	.rt-calc-chip--up {
		background: color-mix(in srgb, var(--rt-up) 12%, transparent);
		color: var(--rt-up);
	}
	.rt-calc-chip--flat {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-calc-card--blue .rt-calc-chip,
	.rt-calc-card--up .rt-calc-chip {
		background: color-mix(in srgb, var(--rt-on-cta) 20%, transparent);
		color: var(--rt-on-cta);
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-calc-card__open,
		.rt-calc-card__arrow {
			transition: none;
		}
	}
</style>

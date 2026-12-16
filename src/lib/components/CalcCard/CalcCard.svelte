<script>
	import Icon from '../Icon/Icon.svelte';
	import Surface from '../Surface/Surface.svelte';
	import Chip from '../Chip/Chip.svelte';
	import Stat from '../Stat/Stat.svelte';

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

	const onFill = $derived(tone !== 'paper');
	const quiet = $derived(onFill ? 'color-mix(in srgb, var(--rt-on-cta) 86%, transparent)' : 'var(--rt-ink-2)');
</script>

<Surface {tone} fill>
	<div class="rt-calc-card__inner" style:--rt-calc-quiet={quiet}>
		<header class="rt-calc-card__head">
			<span class="rt-calc-card__label" class:rt-calc-card__label--strong={onFill}>{label}</span>
			{#if onopen}
				<button
					type="button"
					class="rt-calc-card__open"
					class:rt-calc-card__open--on-fill={onFill}
					aria-label={openLabel || `Open the ${label} receipt`}
					onclick={() => onopen()}
				>
					<span class="rt-calc-card__arrow"><Icon name="arrow-right" size={18} /></span>
				</button>
			{/if}
		</header>
		{#if value}
			<Stat {value} {unit} size={hero ? 'hero' : 'value'} {quiet} />
		{/if}
		{#if chip || note}
			<div class="rt-calc-card__chips">
				{#if chip}<Chip tone={onFill ? 'on-fill' : chipTone} label={chip} />{/if}
				{#if note}<span class="rt-calc-card__note">{note}</span>{/if}
			</div>
		{/if}
		{#if children}
			<div class="rt-calc-card__body">{@render children()}</div>
		{/if}
	</div>
</Surface>

<style>
	.rt-calc-card__inner {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		height: 100%;
	}
	.rt-calc-card__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.rt-calc-card__label {
		color: var(--rt-calc-quiet);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-calc-card__label--strong {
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
		transition: translate var(--rt-motion-press) var(--rt-motion-ease);
	}
	.rt-calc-card__open--on-fill {
		background: color-mix(in srgb, var(--rt-on-cta) 18%, transparent);
		color: var(--rt-on-cta);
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
	.rt-calc-card__chips {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.rt-calc-card__note {
		color: var(--rt-calc-quiet);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-calc-card__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		margin-top: auto;
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-calc-card__open,
		.rt-calc-card__arrow {
			transition: none;
		}
	}
</style>

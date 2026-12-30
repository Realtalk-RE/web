<script>
	import { cities } from './cities.js';
	import Icon from '../Icon/Icon.svelte';
	import CityMark from './CityMark.svelte';

	let {
		kind = 'plain',
		direction = 'up',
		size = 'pill',
		tone = '',
		label = '',
		was = '',
		href,
		children
	} = $props();

	const market = $derived(kind === 'city' ? cities[label] : undefined);
	const cityInk = $derived(market?.ink ?? (tone || undefined));
</script>

{#snippet trend(up)}
	<span class="rt-tag__trend"><Icon name={up ? 'trend-up' : 'trend-down'} size={16} weight="bold" /></span>
{/snippet}

{#if kind === 'sentiment'}
	<span class="rt-tag rt-tag--sentiment rt-tag--{direction === 'up' ? 'up' : 'down'}">
		{@render trend(direction === 'up')}{label}
	</span>
{:else if kind === 'price'}
	<span class="rt-tag rt-tag--price">
		<s>{was}</s>
		<span class="rt-tag--sentiment">{@render trend(false)}{label}</span>
	</span>
{:else if kind === 'city'}
	<svelte:element
		this={href ? 'a' : 'span'}
		{href}
		class="rt-tag rt-tag--city rt-tag--city-{size}"
		class:rt-tag--city-marked={!!market}
		style:--rt-tag-city={cityInk}
	>
		{#if market}
			<span class="rt-tag__skyline"><CityMark code={label} strokeWidth={size === 'pill' ? 1.75 : 2} /></span>
		{/if}
		{label}{@render children?.()}
	</svelte:element>
{:else}
	<span class="rt-tag rt-tag--plain" class:rt-tag--accent={kind === 'accent'} class:rt-tag--large={size === 'large'}>
		{#if children}{@render children()}{:else}{label}{/if}
	</span>
{/if}

<style>
	.rt-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		white-space: nowrap;
	}

	.rt-tag__trend {
		flex: none;
		display: inline-flex;
	}

	.rt-tag--sentiment {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		color: var(--rt-ink);
	}
	.rt-tag--sentiment.rt-tag--up {
		color: var(--rt-up);
	}
	.rt-tag--sentiment.rt-tag--down {
		color: var(--rt-error);
	}

	.rt-tag--price {
		align-items: baseline;
		gap: 0.5rem;
		color: var(--rt-ink);
	}
	.rt-tag--price s {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.rt-tag--price .rt-tag__trend {
		align-self: center;
	}

	.rt-tag--city {
		--rt-tag-city: var(--rt-ink-2);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-tag-city) 10%, transparent);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.rt-tag--city-pill {
		height: 2rem;
		padding: 0 0.75rem;
	}
	.rt-tag--city-plain {
		height: 1.5rem;
		gap: 0.25rem;
		padding: 0 0.5rem;
	}
	.rt-tag--city-pill.rt-tag--city-marked {
		padding-left: 0.5rem;
	}
	.rt-tag--city-plain.rt-tag--city-marked {
		padding-left: 0.25rem;
	}
	.rt-tag__skyline {
		display: inline-flex;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
	}
	.rt-tag--city-plain .rt-tag__skyline {
		width: 0.875rem;
		height: 0.875rem;
	}
	a.rt-tag--city {
		position: relative;
	}
	a.rt-tag--city::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100%, 2.75rem);
		height: 2.75rem;
		translate: -50% -50%;
	}
	a.rt-tag--city:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-tag--plain {
		height: 1.5rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-tag--large {
		height: 2.5rem;
		padding: 0 var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-tag--accent {
		background: color-mix(in srgb, var(--rt-blue) 12%, transparent);
		color: var(--rt-blue-text);
	}
</style>

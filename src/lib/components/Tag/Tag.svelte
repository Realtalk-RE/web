<script>
	import { cities } from './cities.js';
	import Icon from '../Icon/Icon.svelte';

	/**
	 * RealTalk Tag — canvas artboards 02 "Tags" and 11 "City tags".
	 *  - sentiment: a 16px trend line + label, meta 600. Rule 02: up is Up green, down is Ink —
	 *    never Error red. Used for Bull / Bear and +/- figures ("+$150/mo").
	 *  - price: the old price struck through in Ink 2, then the new price with a down line.
	 *  - city: a market's skyline + code on a 10% tint of its ink. size 'pill' = 32 (cards and
	 *    menus), 'plain' = 24 (post headers). Known markets (PHX, AUS, DFW, IND, LAS) come from
	 *    ./cities.js; `tone` is only a fallback for a market not listed there yet.
	 *    Children render after the code — a market's change (canvas N0/N3: "PHX ↗3.1%").
	 *  - plain: a neutral wash pill for a topic or anything else.
	 *  - accent: the same pill on a 12% Blue wash in Blue Text — a flag on a number, like
	 *    "Estimated" in the calculator (canvas N4).
	 */
	let {
		kind = 'plain',
		direction = 'up', // sentiment only: 'up' | 'down'
		size = 'pill', // city only: 'pill' (32) | 'plain' (24)
		tone = '', // city only: fallback ink for an unlisted market
		label = '',
		was = '', // price only: the old price
		href,
		icon,
		children
	} = $props();

	const market = $derived(kind === 'city' ? cities[label] : undefined);
	const cityInk = $derived(market?.ink ?? (tone || undefined));
</script>

{#snippet trend(up)}
	<span class="rt-tag__trend"><Icon name={up ? 'trend-up' : 'trend-down'} size={16} weight="bold" /></span>
{/snippet}

{#if kind === 'sentiment'}
	<span class="rt-tag rt-tag--sentiment" class:rt-tag--up={direction === 'up'}>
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
		style:--rt-tag-city={cityInk}
	>
		{#if icon}
			<span class="rt-tag__icon">{@render icon()}</span>
		{:else if market}
			<svg
				class="rt-tag__skyline"
				viewBox="0 0 24 24"
				fill="none"
				stroke="var(--rt-tag-city)"
				stroke-width={size === 'pill' ? 1.75 : 2}
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				{#each market.paths as d}<path {d} />{/each}
			</svg>
		{/if}
		{label}{@render children?.()}
	</svelte:element>
{:else}
	<span class="rt-tag rt-tag--plain" class:rt-tag--accent={kind === 'accent'}>
		{#if children}{@render children()}{:else}{label}{/if}
	</span>
{/if}

<style>
	.rt-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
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
		gap: 0.375rem;
		color: var(--rt-ink);
	}
	.rt-tag--sentiment.rt-tag--up {
		color: var(--rt-up);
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
		padding: 0 0.875rem 0 0.625rem;
	}
	.rt-tag--city-plain {
		height: 1.5rem;
		gap: 0.25rem;
		padding: 0 0.625rem 0 0.375rem;
	}
	.rt-tag__skyline {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
	}
	.rt-tag--city-plain .rt-tag__skyline {
		width: 0.875rem;
		height: 0.875rem;
	}
	a.rt-tag--city:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-tag--plain {
		padding: 0.1875rem 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-tag--accent {
		background: color-mix(in srgb, var(--rt-blue) 12%, transparent);
		color: var(--rt-blue-text);
	}
</style>

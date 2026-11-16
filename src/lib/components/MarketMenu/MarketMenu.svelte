<script>
	import Icon from '../Icon/Icon.svelte';
	import { cities } from '../Tag/cities.js';
	/**
	 * RealTalk MarketMenu — canvas artboard 05 "Markets". A Lift menu of markets: each row is
	 * a 64px Squircle 24 tile with the market's skyline on an 8% tint of its ink, then the
	 * name and a one-line note. `nearby` adds the "Markets around you" row in Blue Text.
	 * The current row sits on Wash.
	 *
	 * markets: [{ code: 'PHX', name: 'Phoenix, AZ', note: 'Your home market', href }]
	 */
	let { title = 'Suggested markets', markets = [], nearby = true, current = '', onpick } = $props();
</script>

<div class="rt-market-menu">
	{#if title}<span class="rt-market-menu__title">{title}</span>{/if}
	{#if nearby}
		<a
			class="rt-market-menu__row"
			href="#nearby"
			aria-current={current === 'nearby' ? 'true' : undefined}
			onclick={(e) => onpick && (e.preventDefault(), onpick('nearby'))}
		>
			<span class="rt-market-menu__tile rt-market-menu__tile--nearby">
				<Icon name="navigation" size={30} stroke={1.5} />
			</span>
			<span class="rt-market-menu__words">
				<b>Nearby</b><span>Markets around you</span>
			</span>
		</a>
	{/if}
	{#each markets as market (market.code)}
		<a
			class="rt-market-menu__row"
			href={market.href ?? `#${market.code}`}
			aria-current={current === market.code ? 'true' : undefined}
			onclick={(e) => onpick && (e.preventDefault(), onpick(market.code))}
		>
			<span class="rt-market-menu__tile" style:--rt-market-ink={cities[market.code]?.ink}>
				<svg
					width="30"
					height="30"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					{#each cities[market.code]?.paths ?? [] as d}<path {d} />{/each}
				</svg>
			</span>
			<span class="rt-market-menu__words">
				<b>{market.name}</b><span>{market.note}</span>
			</span>
		</a>
	{/each}
</div>

<style>
	.rt-market-menu {
		display: flex;
		flex-direction: column;
		padding: 0.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-market-menu__title {
		padding: 1rem 1rem 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Row radius = menu radius − its 8px inset. */
	.rt-market-menu__row {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		color: inherit;
		text-decoration: none;
	}
	.rt-market-menu__row:hover,
	.rt-market-menu__row[aria-current='true'] {
		background: var(--rt-wash);
	}
	.rt-market-menu__row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-market-menu__tile {
		--rt-market-ink: var(--rt-ink-2);
		flex: none;
		width: 4rem;
		height: 4rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-market-ink) 8%, transparent);
		color: var(--rt-market-ink);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-market-menu__tile--nearby {
		--rt-market-ink: var(--rt-blue-text);
	}

	.rt-market-menu__words {
		display: flex;
		flex-direction: column;
	}
	.rt-market-menu__words b {
		font-weight: 600;
	}
	.rt-market-menu__words span {
		color: var(--rt-ink-2);
	}
</style>

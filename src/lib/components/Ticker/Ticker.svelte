<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Ticker — canvas N0 "Tickers · green up, ink down" (rule 02: up is Up green, down
	 * is Ink, never red). A market number on a pill: name (600), value, change (600).
	 *  - strip:   the desktop markets strip (N1): 36px on Wash, a trend arrow before the change.
	 *  - chip:    on its own (N0): 36px on Wash, a +/− sign before the change.
	 *  - compact: the mobile bar (N6): 32px on Paper with a Line edge, Meta, a +/− sign.
	 * With `href` the ticker links to its source (rule 03); without it, it is plain text.
	 */
	let { name = '', value = '', change = '', up = true, href, variant = 'chip' } = $props();
</script>

<svelte:element this={href ? 'a' : 'span'} {href} class="rt-ticker rt-ticker--{variant}">
	<b>{name}</b>
	<span>{value}</span>
	<span class="rt-ticker__chg" class:rt-ticker__chg--up={up}>
		{#if variant === 'strip'}
			<Icon name={up ? 'trend-up' : 'trend-down'} size={14} stroke={2.5} />
			<span class="rt-ticker__sr">{up ? 'up' : 'down'}</span>
		{:else}{up ? '+' : '−'}{/if}{change}
	</span>
</svelte:element>

<style>
	.rt-ticker {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		height: 2.25rem;
		padding: 0 0.875rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		text-decoration: none;
	}

	a.rt-ticker:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-ticker b,
	.rt-ticker__chg {
		font-weight: 600;
	}

	.rt-ticker--compact {
		gap: 0.375rem;
		height: 2rem;
		padding: 0 0.75rem;
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-size: var(--rt-meta-size);
	}

	.rt-ticker__chg {
		display: inline-flex;
		align-items: center;
		gap: 0.1875rem;
		color: var(--rt-ink);
	}

	.rt-ticker__chg--up {
		color: var(--rt-up);
	}

	.rt-ticker__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
</style>

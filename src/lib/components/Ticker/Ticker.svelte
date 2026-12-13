<script>
	import Icon from '../Icon/Icon.svelte';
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
		height: 2rem;
		padding: 0 0.75rem;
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
		gap: 0.25rem;
		height: 2rem;
		padding: 0 0.75rem;
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-size: var(--rt-meta-size);
	}

	.rt-ticker__chg {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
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

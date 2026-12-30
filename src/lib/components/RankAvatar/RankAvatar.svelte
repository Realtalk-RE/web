<script>
	import Avatar from '../Avatar/Avatar.svelte';

	let { rank = 1, src = '', seed = '' } = $props();

	const PRIZES = ['gold', 'silver', 'bronze'];
	const prize = $derived(PRIZES[rank - 1] ?? '');
</script>

<span class="rt-rank" class:rt-rank--prize={!!prize} data-prize={prize || undefined}>
	<span class="rt-rank__place">{rank}</span>
	<span class="rt-rank__face">
		<Avatar {src} {seed} size={46} />
		{#if prize}
			<svg viewBox="0 0 16 22" aria-hidden="true">
				<path d="M3 11h4v10H3zM9 11h4v10H9z" />
				<circle cx="8" cy="7" r="5" />
			</svg>
		{/if}
	</span>
</span>

<style>
	.rt-rank {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-4);
		font-family: var(--rt-font-family);
	}

	.rt-rank[data-prize='gold'] {
		--rt-prize: var(--rt-gold-3);
	}
	.rt-rank[data-prize='silver'] {
		--rt-prize: color-mix(in srgb, var(--rt-ink-2) 50%, var(--rt-paper));
	}
	.rt-rank[data-prize='bronze'] {
		--rt-prize: var(--rt-gold-4);
	}

	.rt-rank__place {
		min-width: 1.5rem;
		text-align: center;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}

	.rt-rank__face {
		position: relative;
		display: inline-flex;
		padding: 2px;
		border: 2px solid transparent;
		border-radius: 50%;
	}

	.rt-rank--prize .rt-rank__face {
		border-color: var(--rt-prize);
	}

	svg {
		position: absolute;
		right: -0.25rem;
		bottom: -0.5rem;
		width: 1.125rem;
		height: 1.5rem;
		overflow: visible;
		fill: var(--rt-prize);
	}

	circle {
		fill: var(--rt-paper);
		stroke: var(--rt-prize);
		stroke-width: 4;
	}
</style>

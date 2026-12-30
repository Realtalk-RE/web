<script>
	import Icon from '../Icon/Icon.svelte';

	let { stage, size = 16 } = $props();

	const SHARES = { analyze: 25, offer: 50, escrow: 75 };
	const share = $derived(SHARES[stage] ?? 0);
</script>

{#if stage === 'vault'}
	<span class="rt-stage-dial rt-stage-dial--done" style:width="{size}px" style:height="{size}px">
		<Icon name="check" size={size * 0.625} weight="bold" />
	</span>
{:else}
	<svg class="rt-stage-dial" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
		<circle
			class="rt-stage-dial__ring"
			class:rt-stage-dial__ring--dashed={!share}
			cx="10"
			cy="10"
			r="8.5"
			pathLength="100"
		/>
		{#if share}
			<circle
				class="rt-stage-dial__share"
				cx="10"
				cy="10"
				r="2.75"
				pathLength="100"
				stroke-dasharray="{share} 100"
			/>
		{/if}
	</svg>
{/if}

<style>
	.rt-stage-dial {
		display: block;
		flex: none;
		color: var(--rt-ink);
	}
	.rt-stage-dial--done {
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.rt-stage-dial__ring,
	.rt-stage-dial__share {
		fill: none;
		stroke: currentColor;
	}
	.rt-stage-dial__ring {
		stroke-width: 2;
	}
	.rt-stage-dial__ring--dashed {
		stroke-dasharray: 6 4;
	}
	.rt-stage-dial__share {
		stroke-width: 5.5;
		rotate: -90deg;
		transform-origin: center;
	}
</style>

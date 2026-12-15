<script>
	import { onMount } from 'svelte';

	let { text = '' } = $props();

	let live = $state(false);

	onMount(() => {
		live = true;
	});
</script>

<span class="flip" aria-label={text} role="text">
	{#each [...text] as ch, i (i)}
		{#key ch}
			<span class="flip__cell" class:flip__cell--roll={live} aria-hidden="true">{ch}</span>
		{/key}
	{/each}
</span>

<style>
	.flip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-wrap: nowrap;
		perspective: 30rem;
		font-variant-numeric: tabular-nums;
	}
	.flip__cell {
		display: inline-block;
		backface-visibility: hidden;
		white-space: pre;
	}
	.flip__cell--roll {
		animation: flip-roll var(--rt-motion-slow) var(--rt-motion-ease) both;
	}

	@keyframes flip-roll {
		from {
			transform: translateY(65%) rotateX(-80deg);
			opacity: 0;
		}
		50% {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.flip__cell--roll {
			animation: none;
		}
	}
</style>

<script>
	let { kind = 'words', width = '100%', height = '', lines = 1, label = '' } = $props();

	const LAST_LINE = '64%';
	const region = $derived(
		label
			? { role: 'status', 'aria-label': label, 'aria-busy': 'true' }
			: { 'aria-hidden': 'true' }
	);
</script>

{#if kind === 'words'}
	<span class="rt-skeleton rt-skeleton--words" style:width {...region}>
		{#each { length: lines }, i (i)}
			<span
				class="rt-skeleton__line"
				style:width={lines > 1 && i === lines - 1 ? LAST_LINE : '100%'}
			></span>
		{/each}
	</span>
{:else if kind === 'circle'}
	<span
		class="rt-skeleton rt-skeleton--circle"
		style:--size={height || '2.5rem'}
		{...region}
	></span>
{:else}
	<span
		class="rt-skeleton rt-skeleton--block"
		style:width
		style:height={height || '100%'}
		{...region}
	></span>
{/if}

<style>
	.rt-skeleton {
		--rt-glint: color-mix(in srgb, var(--rt-ink) 7%, transparent);
		box-sizing: border-box;
		max-width: 100%;
	}
	.rt-skeleton--words {
		display: inline-block;
		vertical-align: top;
	}
	.rt-skeleton__line {
		display: flex;
		align-items: center;
		height: 1lh;
	}
	.rt-skeleton__line::before {
		content: '';
		width: 100%;
		height: 0.75em;
		border-radius: var(--rt-radius-pill);
		background-color: var(--rt-wash);
	}
	.rt-skeleton--block,
	.rt-skeleton--circle {
		display: block;
		flex: none;
		background-color: var(--rt-wash);
	}
	.rt-skeleton--block {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-skeleton--circle {
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-skeleton__line::before,
		.rt-skeleton--block,
		.rt-skeleton--circle {
			animation: rt-glint-loop calc((var(--rt-motion-slow) + var(--rt-motion-press)) * 4) ease-in-out
				infinite;
		}
	}
</style>

<script>
	let { kind = 'line', width = '100%', height = '', count = 1, label = 'Loading' } = $props();

	const ROW_WIDTHS = ['92%', '78%', '64%'];
</script>

<div class="rt-skeleton rt-skeleton--{kind}" role="status" aria-label={label} aria-busy="true">
	{#each Array.from({ length: count }, (_, i) => i) as i (i)}
		{#if kind === 'post'}
			<div class="rt-skeleton__post">
				<span class="rt-skeleton__shape rt-skeleton__shape--circle" style:--size="2.5rem"></span>
				<div class="rt-skeleton__stack">
					<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width="38%"></span>
					<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width="92%"></span>
					<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width="70%"></span>
				</div>
			</div>
		{:else if kind === 'card'}
			<div class="rt-skeleton__card">
				<span class="rt-skeleton__shape rt-skeleton__shape--block" style:height={height || '10rem'}
				></span>
				<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width="72%"></span>
				<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width="48%"></span>
			</div>
		{:else if kind === 'text'}
			<div class="rt-skeleton__stack">
				{#each ROW_WIDTHS as rowWidth (rowWidth)}
					<span class="rt-skeleton__shape rt-skeleton__shape--line" style:width={rowWidth}></span>
				{/each}
			</div>
		{:else if kind === 'circle'}
			<span class="rt-skeleton__shape rt-skeleton__shape--circle" style:--size={height || '2.5rem'}
			></span>
		{:else}
			<span
				class="rt-skeleton__shape rt-skeleton__shape--{kind}"
				style:width
				style:height={height || undefined}
			></span>
		{/if}
	{/each}
</div>

<style>
	.rt-skeleton {
		display: grid;
		gap: 1.5rem;
		width: 100%;
	}
	.rt-skeleton--line,
	.rt-skeleton--title {
		gap: 0.5rem;
	}
	.rt-skeleton--circle {
		display: inline-grid;
		width: auto;
	}
	.rt-skeleton__post {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.75rem;
		align-items: start;
	}
	.rt-skeleton__card,
	.rt-skeleton__stack {
		display: grid;
		gap: 0.5rem;
	}
	.rt-skeleton__card .rt-skeleton__shape--block {
		margin-bottom: 0.25rem;
	}
	.rt-skeleton__shape {
		display: block;
		background: var(--rt-wash);
		border-radius: var(--rt-radius-pill);
	}
	.rt-skeleton__shape--line {
		height: var(--rt-meta-size);
		margin: calc((var(--rt-meta-line) - var(--rt-meta-size)) / 2) 0;
	}
	.rt-skeleton__shape--title {
		height: var(--rt-title-size);
		margin: calc((var(--rt-title-line) - var(--rt-title-size)) / 2) 0;
	}
	.rt-skeleton__shape--block {
		width: 100%;
		height: 6rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-skeleton__shape--circle {
		width: var(--size);
		height: var(--size);
		flex: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-skeleton__shape {
			animation: rt-skeleton-pulse var(--rt-motion-slow) var(--rt-motion-ease) infinite;
		}
	}

	@keyframes rt-skeleton-pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}
</style>

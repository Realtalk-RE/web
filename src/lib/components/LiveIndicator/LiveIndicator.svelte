<script>
	let { label = 'Live', note = '' } = $props();
</script>

<span class="rt-live-indicator">
	<span class="rt-live-indicator__pill">{label}</span>
	{#if note}{note}{/if}
</span>

<style>
	.rt-live-indicator {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
		white-space: nowrap;
	}

	.rt-live-indicator__pill {
		height: 1.25rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		text-transform: uppercase;
	}
</style>

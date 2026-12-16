<script>
	let { label = '' } = $props();
</script>

<span class="rt-meter">{label}</span>

<style>
	.rt-meter {
		flex: none;
		height: 1.5rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 600;
		white-space: nowrap;
	}
</style>

<script>
	let { title = '', body = '', source = '' } = $props();
</script>

<div class="rt-badge-note" aria-live="polite">
	<b>{title}</b>
	<span class="rt-badge-note__body">{body}</span>
	{#if source}<span class="rt-badge-note__source">{source}</span>{/if}
</div>

<style>
	.rt-badge-note {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-badge-note__body {
		color: var(--rt-ink-2);
	}
	.rt-badge-note__source {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

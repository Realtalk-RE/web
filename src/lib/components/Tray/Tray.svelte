<script>
	let { title = '', note = '', action, children, span = 1, size = 'title' } = $props();
</script>

<section class="rt-tray" class:rt-tray--wide={span === 2} aria-label={title || undefined}>
	{#if title || note || action}
		<header class="rt-tray__head" class:rt-tray__head--label={size === 'label'}>
			<span class="rt-tray__words" class:rt-tray__words--label={size === 'label'}>
				{#if title}<b>{title}</b>{/if}
				{#if note}<span>{note}</span>{/if}
			</span>
			{#if action}<span class="rt-tray__action">{@render action()}</span>{/if}
		</header>
	{/if}
	<div class="rt-tray__panel">{@render children?.()}</div>
</section>

<style>
	.rt-tray {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
		height: 100%;
		box-sizing: border-box;
		padding: 0.5rem;
		border-radius: 1.75rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-tray--wide {
		grid-column: 1 / -1;
	}

	.rt-tray__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.5rem 0.5rem 0;
	}
	.rt-tray__head--label {
		padding: 0;
	}
	.rt-tray__action {
		display: flex;
		flex-shrink: 0;
	}
	.rt-tray__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-tray__words b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-tray__words--label b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-tray__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-tray__panel {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem;
		border-radius: 1.25rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
</style>

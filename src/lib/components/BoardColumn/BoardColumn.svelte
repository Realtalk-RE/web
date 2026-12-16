<script>
	let { id, title, count = 0, over = false, label = '', empty = '', mark, action, children } = $props();
</script>

<div
	class="rt-board-column"
	class:rt-board-column--over={over}
	role="group"
	aria-label={label || `${title}, ${count}`}
	data-stage={id}
>
	<header class="rt-board-column__head">
		{@render mark?.()}
		<h3>{title}</h3>
		<span class="rt-board-column__count">{count}</span>
		{#if action}<span class="rt-board-column__action">{@render action()}</span>{/if}
	</header>
	{@render children?.()}
	{#if empty}<p class="rt-board-column__empty">{empty}</p>{/if}
</div>

<style>
	.rt-board-column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2);
		scroll-snap-align: start;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-wash) 40%, var(--rt-screen));
		transition: background-color var(--rt-motion) ease-out;
	}
	.rt-board-column--over {
		background: color-mix(in srgb, var(--rt-wash) 80%, var(--rt-screen));
	}
	.rt-board-column__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 2rem;
		padding-inline-start: var(--rt-space-1);
	}
	.rt-board-column__head h3 {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.rt-board-column__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
	}
	.rt-board-column__action {
		display: flex;
		margin-inline-start: auto;
	}
	.rt-board-column__empty {
		margin: 0;
		padding: var(--rt-space-4) 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-board-column {
			transition: none;
		}
	}
</style>

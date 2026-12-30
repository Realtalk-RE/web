<script>
	let {
		title = '',
		subtitle = '',
		checked = $bindable(false),
		recommended = false,
		prominent = false,
		trailing = false,
		disabled = false,
		onchange,
		children
	} = $props();

	function toggle() {
		checked = !checked;
		onchange?.(checked);
	}
</script>

<div
	class="rt-toggle"
	class:rt-toggle--prominent={prominent}
	class:rt-toggle--trailing={trailing}
	class:rt-toggle--disabled={disabled}
>
	<button
		type="button"
		class="rt-toggle__hit"
		role="switch"
		aria-checked={checked}
		aria-label={title}
		{disabled}
		onclick={toggle}
	>
		<span class="rt-toggle__switch" class:rt-toggle__switch--on={checked}>
			<span class="rt-toggle__thumb"></span>
		</span>
	</button>
	<div class="rt-toggle__text">
		<span class="rt-toggle__title">
			{title}
			{#if recommended}<span class="rt-toggle__badge">Recommended</span>{/if}
		</span>
		{#if subtitle}<span class="rt-toggle__subtitle">{subtitle}</span>{/if}
		{#if children}<div class="rt-toggle__children">{@render children()}</div>{/if}
	</div>
</div>

<style>
	.rt-toggle {
		--rt-toggle-line: var(--rt-body-line);
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-toggle--prominent {
		--rt-toggle-line: var(--rt-title-line);
	}

	.rt-toggle--trailing {
		flex-direction: row-reverse;
		align-items: center;
	}
	.rt-toggle--trailing .rt-toggle__hit {
		margin-top: 0;
	}
	.rt-toggle--trailing .rt-toggle__title {
		font-weight: 400;
	}

	.rt-toggle--disabled .rt-toggle__hit,
	.rt-toggle--disabled .rt-toggle__title,
	.rt-toggle--disabled .rt-toggle__subtitle {
		opacity: var(--rt-disabled-opacity);
	}

	.rt-toggle__hit {
		flex: none;
		position: relative;
		width: 2rem;
		height: 2.75rem;
		margin-top: calc((var(--rt-toggle-line) - 2.75rem) / 2);
		padding: 0;
		border: 0;
		background: none;
		display: flex;
		align-items: center;
		cursor: pointer;
	}
	.rt-toggle__hit::after {
		content: '';
		position: absolute;
		inset: 0 -0.375rem;
	}
	.rt-toggle__hit:disabled {
		cursor: default;
	}
	.rt-toggle__hit:focus-visible {
		outline: none;
	}
	.rt-toggle__hit:focus-visible .rt-toggle__switch {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-toggle__switch {
		position: relative;
		width: 2rem;
		height: 1.125rem;
		overflow: hidden;
		border-radius: var(--rt-radius-control);
		background: var(--rt-line);
		transition: background-color var(--rt-motion-press) ease-out;
	}
	.rt-toggle__switch--on {
		background: var(--rt-blue);
	}
	.rt-toggle__thumb {
		position: absolute;
		top: 0.125rem;
		left: 0.125rem;
		width: 0.875rem;
		height: 0.875rem;
		border-radius: calc(var(--rt-radius-control) - 0.125rem);
		background: var(--rt-paper);
		transition: left var(--rt-motion-press) ease-out;
	}
	.rt-toggle__switch--on .rt-toggle__thumb {
		left: 1rem;
	}

	.rt-toggle__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-toggle__title {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: var(--rt-weight-medium);
	}
	.rt-toggle--prominent .rt-toggle__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-toggle__badge {
		height: 1.5rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.rt-toggle__subtitle {
		color: var(--rt-ink-2);
	}
	.rt-toggle__children {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}
</style>

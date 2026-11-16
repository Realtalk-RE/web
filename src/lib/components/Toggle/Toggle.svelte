<script>
	/**
	 * RealTalk Toggle — canvas artboard 03 "Toggles". The switch leads, the words follow:
	 * a 44 × 26 track (Blue on, Line off) with a 20px Paper thumb on Raise, then a 600 title,
	 * an optional "Recommended" pill and an Ink 2 subtitle. `prominent` sets the title at
	 * Title size for the master switch of a group. Children render under the words (the
	 * Checkbox sub-items). `trailing` puts the switch at the end of the row instead — the
	 * settings rows of artboard 13.
	 */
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

<div class="rt-toggle" class:rt-toggle--prominent={prominent} class:rt-toggle--trailing={trailing}>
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
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	/* 44px hit area around a 26px track, centered on the title's first line. */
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

	.rt-toggle__hit {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		margin-top: -0.6875rem;
		padding: 0;
		border: 0;
		background: none;
		display: flex;
		align-items: center;
		cursor: pointer;
	}
	.rt-toggle__hit:disabled {
		cursor: default;
	}
	.rt-toggle__hit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
		border-radius: var(--rt-radius-pill);
	}

	.rt-toggle__switch {
		position: relative;
		width: 2.75rem;
		height: 1.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		transition: background-color 0.12s ease-out;
	}
	.rt-toggle__switch--on {
		background: var(--rt-blue);
	}
	.rt-toggle__thumb {
		position: absolute;
		top: 0.1875rem;
		left: 0.1875rem;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		transition: left 0.12s ease-out;
	}
	.rt-toggle__switch--on .rt-toggle__thumb {
		left: 1.3125rem;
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
		font-weight: 600;
	}
	.rt-toggle--prominent .rt-toggle__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-toggle__badge {
		height: 1.5rem;
		padding: 0 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: 1.5rem;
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

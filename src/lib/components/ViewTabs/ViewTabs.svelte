<script>
	let { options = [], active = '', onchange, label = undefined, tone = 'underline' } = $props();
</script>

<div class="rt-view-tabs rt-view-tabs--{tone}" role="group" aria-label={label}>
	{#each options as option (option.id)}
		<button
			type="button"
			class="rt-view-tabs__tab"
			aria-pressed={option.id === active}
			onclick={() => onchange?.(option.id)}>{option.label}</button
		>
	{/each}
</div>

<style>
	.rt-view-tabs {
		display: flex;
		max-width: 100%;
		overflow-x: auto;
		scrollbar-width: none;
		font-family: var(--rt-font-family);
	}

	.rt-view-tabs__tab {
		flex: none;
		position: relative;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font-family: inherit;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: var(--rt-weight-semibold);
		white-space: nowrap;
		cursor: pointer;
		transition: color var(--rt-motion-press) ease-out;
	}

	.rt-view-tabs__tab:hover,
	.rt-view-tabs__tab[aria-pressed='true'] {
		color: var(--rt-ink);
	}

	.rt-view-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}

	.rt-view-tabs--underline {
		gap: var(--rt-space-4);
	}

	.rt-view-tabs--underline .rt-view-tabs__tab {
		min-height: 2.5rem;
		padding: var(--rt-space-2) 0;
	}

	.rt-view-tabs--underline .rt-view-tabs__tab[aria-pressed='true']::after,
	.rt-view-tabs--ruled .rt-view-tabs__tab[aria-pressed='true']::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 2px;
		background: var(--rt-ink);
	}

	.rt-view-tabs--ruled {
		box-shadow: inset 0 -1px 0 var(--rt-line);
	}

	.rt-view-tabs--ruled .rt-view-tabs__tab {
		padding: var(--rt-space-3) var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-view-tabs--boxed {
		width: fit-content;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-view-tabs--boxed .rt-view-tabs__tab {
		min-height: 2.75rem;
		padding: 0 var(--rt-space-4);
	}

	.rt-view-tabs--boxed .rt-view-tabs__tab + .rt-view-tabs__tab {
		border-left: 1px solid var(--rt-line);
	}

	.rt-view-tabs--boxed .rt-view-tabs__tab[aria-pressed='true'] {
		background: var(--rt-wash);
	}
</style>

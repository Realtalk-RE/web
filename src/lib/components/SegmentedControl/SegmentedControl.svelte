<script>
	/**
	 * RealTalk SegmentedControl — canvas artboard 03 (Price / Cash flow, Dates / Flexible) and
	 * 14 (Monthly / Yearly). A Wash track, options share its width; the picked one is a Paper
	 * pill with Raise. 44px tall, body 600. The parent sets the width.
	 * size 'compact' (inside a card, artboard 12): 40px, meta 600.
	 * size 'small' (a section head's filter, canvas N0 / N1): 32px, meta 600, options sized to
	 * their labels.
	 * tone 'outlined' (the mobile paywall, artboard 14): a Paper track with a Line edge, the
	 * picked option filled Ink.
	 */
	let {
		options = [],
		active = '',
		onchange,
		label = undefined,
		size = 'default',
		tone = 'wash'
	} = $props();
</script>

<div class="rt-segmented rt-segmented--{size} rt-segmented--{tone}" role="group" aria-label={label}>
	{#each options as option (option.id)}
		<button
			type="button"
			aria-pressed={option.id === active}
			class="rt-segmented__option"
			class:rt-segmented__option--active={option.id === active}
			onclick={() => onchange?.(option.id)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.rt-segmented {
		display: flex;
		max-width: 100%;
		overflow-x: auto;
		scrollbar-width: none;
		padding: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-segmented__option {
		flex: 1 0 0;
		min-width: max-content;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink-2);
		white-space: nowrap;
		cursor: pointer;
		transition: all 0.12s ease-out;
	}

	.rt-segmented--compact .rt-segmented__option {
		height: 2.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-segmented--small .rt-segmented__option {
		flex: none;
		height: 2rem;
		padding: 0 0.875rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-segmented__option--active {
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-segmented--outlined {
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.rt-segmented--outlined .rt-segmented__option--active {
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: none;
	}

	.rt-segmented__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>

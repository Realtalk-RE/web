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
		tone = 'wash',
		fit = false
	} = $props();

	let root = $state();
	let pill = $state({ x: 0, width: 0 });
	let ready = $state(false);
	let gliding = $state(false);

	function measure() {
		const button = root?.querySelector('[aria-pressed="true"]');
		if (!button) {
			ready = false;
			return;
		}
		pill = { x: button.offsetLeft, width: button.offsetWidth };
		if (ready) return;
		ready = true;
		requestAnimationFrame(() => requestAnimationFrame(() => (gliding = true)));
	}

	$effect(() => {
		void active;
		void options;
		measure();
	});

	$effect(() => {
		const watcher = new ResizeObserver(measure);
		watcher.observe(root);
		for (const button of root.querySelectorAll('button')) watcher.observe(button);
		return () => watcher.disconnect();
	});
</script>

<div
	bind:this={root}
	class="rt-segmented rt-segmented--{size} rt-segmented--{tone}"
	class:rt-segmented--fit={fit}
	class:rt-segmented--ready={ready}
	class:rt-segmented--gliding={gliding}
	role="group"
	aria-label={label}
>
	<span
		class="rt-segmented__pill"
		aria-hidden="true"
		style:width="{pill.width}px"
		style:transform="translateX({pill.x}px)"
	></span>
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
		position: relative;
		display: flex;
		max-width: 100%;
		overflow-x: auto;
		scrollbar-width: none;
		padding: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-segmented--fit {
		width: fit-content;
	}

	.rt-segmented__pill {
		position: absolute;
		top: 0.25rem;
		bottom: 0.25rem;
		left: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		opacity: 0;
		pointer-events: none;
	}

	.rt-segmented--ready .rt-segmented__pill {
		opacity: 1;
	}

	.rt-segmented--gliding .rt-segmented__pill {
		transition:
			transform 320ms cubic-bezier(0.32, 0.9, 0.3, 1),
			width 320ms cubic-bezier(0.32, 0.9, 0.3, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-segmented--gliding .rt-segmented__pill {
			transition: none;
		}
	}

	.rt-segmented__option {
		position: relative;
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
		transition: color 0.2s ease-out;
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
		color: var(--rt-ink);
	}

	.rt-segmented:not(.rt-segmented--ready) .rt-segmented__option--active {
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-segmented--outlined {
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.rt-segmented--outlined .rt-segmented__pill {
		background: var(--rt-ink);
		box-shadow: none;
	}
	.rt-segmented--outlined .rt-segmented__option--active {
		color: var(--rt-paper);
	}
	.rt-segmented--outlined:not(.rt-segmented--ready) .rt-segmented__option--active {
		background: var(--rt-ink);
		box-shadow: none;
	}

	.rt-segmented__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>

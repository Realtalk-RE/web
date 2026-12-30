<script>
	import Icon from '../Icon/Icon.svelte';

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
			aria-label={option.icon ? option.label : undefined}
			title={option.icon ? option.label : undefined}
			onclick={() => onchange?.(option.id)}
		>
			{#if option.icon}<Icon name={option.icon} size={20} />{:else}{option.label}{/if}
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
		border-radius: var(--rt-radius-search);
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
		border-radius: calc(var(--rt-radius-search) - 0.25rem);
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
			transform var(--rt-motion-slow) var(--rt-motion-ease),
			width 320ms cubic-bezier(0.32, 0.9, 0.3, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-segmented--gliding .rt-segmented__pill {
			transition: none;
		}
	}

	.rt-segmented__option {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 1 0 0;
		min-width: max-content;
		height: 2.5rem;
		padding: 0 0.75rem;
		border: none;
		border-radius: calc(var(--rt-radius-search) - 0.25rem);
		background: transparent;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-medium);
		color: var(--rt-ink-2);
		white-space: nowrap;
		cursor: pointer;
		transition: color var(--rt-motion) ease-out;
	}

	.rt-segmented--compact .rt-segmented__option {
		height: 2rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-segmented--small .rt-segmented__option {
		flex: none;
		height: 2rem;
		padding: 0 var(--rt-space-4);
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

	.rt-segmented--underline {
		padding: 0;
		border-radius: 0;
		background: transparent;
	}
	.rt-segmented--underline .rt-segmented__option {
		padding: 0 var(--rt-space-3);
		border-radius: 0;
	}
	.rt-segmented--underline .rt-segmented__pill {
		top: auto;
		bottom: 0;
		height: 2px;
		border-radius: 0;
		background: linear-gradient(var(--rt-ink), var(--rt-ink)) center / calc(100% - 1.5rem) 100% no-repeat;
		box-shadow: none;
	}
	.rt-segmented--underline:not(.rt-segmented--ready) .rt-segmented__option--active {
		background: transparent;
		box-shadow: none;
	}

	.rt-segmented__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>

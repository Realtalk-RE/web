<script>
	import Icon from '../Icon/Icon.svelte';

	let { options = [], value = '', onchange, label = 'Sort' } = $props();

	let open = $state(false);
	let root = $state();
	let button = $state();

	const current = $derived(options.find((o) => o.id === value)?.label ?? '');

	function pick(option) {
		open = false;
		onchange?.(option.id);
		button?.focus();
	}

	function onkeydown(event) {
		if (event.key === 'Escape' && open) {
			open = false;
			button?.focus();
			return;
		}
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		if (!open) {
			open = true;
			return;
		}
		const items = [...root.querySelectorAll('[role="option"]')];
		const at = items.indexOf(document.activeElement);
		const next =
			event.key === 'ArrowDown' ? Math.min(items.length - 1, at + 1) : Math.max(0, at - 1);
		items[next]?.focus();
	}

	function onfocusout(event) {
		if (!root.contains(event.relatedTarget)) open = false;
	}
</script>

<div class="rt-sort-menu" bind:this={root} {onfocusout}>
	<button
		bind:this={button}
		type="button"
		class="rt-sort-menu__trigger"
		class:rt-sort-menu__trigger--open={open}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-label="{label}: {current}"
		{onkeydown}
		onclick={() => (open = !open)}
	>
		<span>{current}</span>
		<span class="rt-sort-menu__chevron"><Icon name="chevron-down" size={16} /></span>
	</button>
	{#if open}
		<ul class="rt-sort-menu__list" role="listbox" aria-label={label} {onkeydown}>
			{#each options as option (option.id)}
				<li>
					<button
						type="button"
						role="option"
						aria-selected={option.id === value}
						class="rt-sort-menu__option"
						onclick={() => pick(option)}
					>
						{option.label}
						{#if option.id === value}<Icon name="check" size={18} />{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.rt-sort-menu {
		position: relative;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}

	.rt-sort-menu__trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		height: 2rem;
		padding: 0 0.625rem 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-sort-menu__trigger:hover,
	.rt-sort-menu__trigger--open {
		color: var(--rt-ink);
	}
	.rt-sort-menu__trigger:focus-visible {
		outline: 2px solid var(--rt-blue);
		outline-offset: 2px;
	}

	.rt-sort-menu__chevron {
		display: flex;
		transition: transform 0.12s ease-out;
	}
	.rt-sort-menu__trigger--open .rt-sort-menu__chevron {
		transform: rotate(180deg);
	}

	.rt-sort-menu__list {
		position: absolute;
		z-index: 5;
		top: calc(100% + 0.5rem);
		left: 0;
		min-width: 12rem;
		margin: 0;
		padding: 0.5rem;
		list-style: none;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-sort-menu__option {
		width: 100%;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: inherit;
		font-family: inherit;
		font-size: var(--rt-body-size);
		text-align: left;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		cursor: pointer;
	}
	.rt-sort-menu__option[aria-selected='true'] {
		font-weight: 600;
	}
	.rt-sort-menu__option:hover,
	.rt-sort-menu__option:focus-visible {
		outline: none;
		background: var(--rt-wash);
	}
</style>

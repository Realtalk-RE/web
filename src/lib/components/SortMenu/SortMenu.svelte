<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		options = [],
		actions = [],
		value = '',
		onchange,
		onaction,
		label = 'Sort',
		heading = false,
		selected = undefined,
		summary = '',
		size = 'meta',
		align = 'start',
		icon = '',
		outlined = false
	} = $props();

	const multiple = $derived(Array.isArray(selected));
	const isOn = (id) => (multiple ? selected.includes(id) : id === value);

	let open = $state(false);
	let root = $state();
	let button = $state();

	const chosenIcon = $derived(options.find((o) => o.id === value)?.icon ?? '');
	const current = $derived(summary || (options.find((o) => o.id === value)?.label ?? ''));

	function pick(option) {
		onchange?.(option.id);
		if (multiple) return;
		open = false;
		button?.focus();
	}

	function act(action) {
		open = false;
		onaction?.(action.id);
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
		const items = [...root.querySelectorAll('.rt-sort-menu__option')];
		const at = items.indexOf(document.activeElement);
		const next =
			event.key === 'ArrowDown' ? Math.min(items.length - 1, at + 1) : Math.max(0, at - 1);
		items[next]?.focus();
	}

	function onfocusout(event) {
		if (!root.contains(event.relatedTarget)) open = false;
	}
</script>

{#snippet trigger()}
	<button
		bind:this={button}
		type="button"
		class="rt-sort-menu__trigger"
		class:rt-sort-menu__trigger--heading={heading}
		class:rt-sort-menu__trigger--body={size === 'body'}
		class:rt-sort-menu__trigger--outlined={outlined}
		class:rt-sort-menu__trigger--icon={icon}
		class:rt-sort-menu__trigger--open={open}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-label={current ? `${label}: ${current}` : label}
		{onkeydown}
		onclick={() => (open = !open)}
	>
		{#if icon}
			<Icon name={icon} size={20} />
		{:else}
			{#if outlined && chosenIcon}<Icon name={chosenIcon} size={20} />{/if}
			<span>{current || label}</span>
			<span class="rt-sort-menu__chevron"><Icon name="chevron-down" size={heading ? 24 : 16} /></span>
		{/if}
	</button>
{/snippet}

<div class="rt-sort-menu" bind:this={root} {onfocusout}>
	{#if heading}
		<h1 class="rt-sort-menu__heading">{@render trigger()}</h1>
	{:else}
		{@render trigger()}
	{/if}
	{#if open}
		<ul
			class="rt-sort-menu__list"
			class:rt-sort-menu__list--end={align === 'end'}
			role="listbox"
			aria-label={label}
			aria-multiselectable={multiple || undefined}
			{onkeydown}
		>
			{#each options as option (option.id)}
				<li>
					<button
						type="button"
						role="option"
						aria-selected={isOn(option.id)}
						class="rt-sort-menu__option"
						onclick={() => pick(option)}
					>
						{#if option.icon}
							<span class="rt-sort-menu__face"><Icon name={option.icon} size={20} />{option.label}</span>
						{:else}
							{option.label}
						{/if}
						{#if isOn(option.id)}<Icon name="check" size={18} />{/if}
					</button>
				</li>
			{/each}
			{#if actions.length}
				<li class="rt-sort-menu__rule" role="separator"></li>
				{#each actions as action (action.id)}
					<li>
						<button type="button" class="rt-sort-menu__option" onclick={() => act(action)}>
							{action.label}
							<Icon name="plus" size={18} />
						</button>
					</li>
				{/each}
			{/if}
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
		padding: 0 var(--rt-space-3) 0 0.75rem;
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

	.rt-sort-menu__heading {
		margin: 0;
		font: inherit;
	}
	.rt-sort-menu__trigger--heading {
		height: auto;
		padding: 0;
		gap: 0.5rem;
		background: none;
		border-radius: 0;
		text-align: start;
		color: var(--rt-ink);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-sort-menu__trigger--body {
		height: auto;
		padding: var(--rt-space-1) var(--rt-space-2);
		gap: var(--rt-space-1);
		background: transparent;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-body-weight);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-sort-menu__trigger--body:hover,
	.rt-sort-menu__trigger--body.rt-sort-menu__trigger--open {
		background: var(--rt-wash);
	}

	.rt-sort-menu__trigger--outlined {
		height: 2.25rem;
		gap: var(--rt-space-2);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-sort-menu__trigger--outlined .rt-sort-menu__chevron {
		color: var(--rt-ink-2);
	}
	.rt-sort-menu__trigger--icon {
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		background: transparent;
	}
	@media (hover: hover) {
		.rt-sort-menu__trigger--outlined:hover,
		.rt-sort-menu__trigger--icon:hover {
			background: var(--rt-wash);
		}
	}
	.rt-sort-menu__face {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-3);
	}

	.rt-sort-menu__chevron {
		display: flex;
		transition: transform var(--rt-motion-press) ease-out;
	}
	.rt-sort-menu__trigger--open .rt-sort-menu__chevron {
		transform: rotate(180deg);
	}

	.rt-sort-menu__list {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 4);
		top: calc(100% + 0.5rem);
		left: 0;
		min-width: 12rem;
		max-height: min(26rem, 60dvh);
		box-sizing: border-box;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin: 0;
		padding: 0.5rem;
		list-style: none;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-sort-menu__list--end {
		left: auto;
		right: 0;
	}

	.rt-sort-menu__rule {
		height: 1px;
		margin: var(--rt-space-2) var(--rt-space-3);
		background: var(--rt-line);
	}
	.rt-sort-menu__option {
		width: 100%;
		height: 3rem;
		padding: 0 var(--rt-space-3);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: var(--rt-ink-2);
		font-family: inherit;
		font-size: var(--rt-body-size);
		font-weight: 600;
		text-align: left;
		white-space: nowrap;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		cursor: pointer;
		transition:
			background var(--rt-motion-press) ease-out,
			color 120ms ease-out;
	}
	.rt-sort-menu__option[aria-selected='true'] {
		color: var(--rt-ink);
	}
	.rt-sort-menu__option:hover,
	.rt-sort-menu__option:focus-visible {
		outline: none;
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
</style>

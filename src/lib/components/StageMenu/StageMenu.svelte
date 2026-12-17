<script>
	import Icon from '../Icon/Icon.svelte';
	import StageMark from './StageMark.svelte';

	let { stages = [], value = '', onchange, removeLabel = '', onremove, quiet = false } = $props();

	const id = $props.id();
	let button = $state();
	let menu = $state();

	const current = $derived(stages.find((s) => s.id === value)?.label ?? '');

	function place() {
		if (!button || !menu) return;
		const rect = button.getBoundingClientRect();
		const upward = rect.bottom > window.innerHeight / 2;
		menu.style.top = upward ? 'auto' : `${rect.bottom + 4}px`;
		menu.style.bottom = upward ? `${window.innerHeight - rect.top + 4}px` : 'auto';
		menu.style.right = `${document.documentElement.clientWidth - rect.right}px`;
	}

	function focusCurrent(event) {
		if (event.newState === 'open') menu.querySelector('[aria-checked="true"]')?.focus();
	}

	function close() {
		if (menu?.matches(':popover-open')) menu.hidePopover();
	}

	function pick(stage) {
		close();
		onchange?.(stage);
	}

	function remove() {
		close();
		onremove?.();
	}

	function onkeydown(event) {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		const items = [...menu.querySelectorAll('button')];
		const at = items.indexOf(document.activeElement);
		const step = event.key === 'ArrowDown' ? 1 : -1;
		items[(at + step + items.length) % items.length]?.focus();
	}

	$effect(() => {
		const follow = () => {
			if (menu?.matches(':popover-open')) place();
		};
		window.addEventListener('scroll', follow, true);
		window.addEventListener('resize', follow);
		return () => {
			window.removeEventListener('scroll', follow, true);
			window.removeEventListener('resize', follow);
		};
	});
</script>

<button
	bind:this={button}
	type="button"
	class="rt-stage-menu__trigger"
	popovertarget={id}
	aria-haspopup="menu"
	aria-label="Stage: {current}"
	title={current}
>
	<StageMark stage={value} {quiet} />
</button>

<div
	bind:this={menu}
	{id}
	popover="auto"
	class="rt-stage-menu"
	role="menu"
	tabindex="-1"
	aria-label="Move to stage"
	onbeforetoggle={(event) => event.newState === 'open' && place()}
	ontoggle={focusCurrent}
	{onkeydown}
>
	{#each stages as stage (stage.id)}
		<button
			type="button"
			role="menuitemradio"
			aria-checked={stage.id === value}
			class="rt-stage-menu__item"
			onclick={() => pick(stage.id)}
		>
			<StageMark stage={stage.id} />
			<span>{stage.label}</span>
			{#if stage.id === value}<Icon name="check" size={16} />{/if}
		</button>
	{/each}
	{#if removeLabel}
		<span class="rt-stage-menu__rule" role="separator"></span>
		<button type="button" role="menuitem" class="rt-stage-menu__item" onclick={remove}>
			<Icon name="trash" size={16} />
			<span>{removeLabel}</span>
		</button>
	{/if}
</div>

<style>
	.rt-stage-menu__trigger {
		display: grid;
		flex: none;
		place-items: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		cursor: pointer;
	}
	.rt-stage-menu__trigger:hover {
		background: var(--rt-line);
	}
	.rt-stage-menu__trigger:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-stage-menu {
		position: fixed;
		inset: auto;
		min-width: 12rem;
		margin: 0;
		padding: var(--rt-space-2);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}
	.rt-stage-menu:popover-open {
		display: flex;
		flex-direction: column;
	}

	.rt-stage-menu__item {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 2.5rem;
		padding: 0 var(--rt-space-2);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		font: inherit;
		font-weight: 600;
		text-align: start;
		color: var(--rt-ink);
		cursor: pointer;
	}
	.rt-stage-menu__item span {
		flex: 1;
	}
	.rt-stage-menu__item:hover,
	.rt-stage-menu__item:focus-visible {
		outline: none;
		background: var(--rt-wash);
	}

	.rt-stage-menu__rule {
		height: 1px;
		margin: var(--rt-space-1) var(--rt-space-2);
		background: var(--rt-line);
	}
</style>

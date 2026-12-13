<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Select — canvas artboard 03 "Property type". A 56px Squircle 24 field: meta label
	 * over the value, a chevron that turns when open. The list opens below on a Lift menu;
	 * the chosen option is Wash and 600 with a check. Escape closes, arrows move.
	 */
	let { label = '', options = [], value = $bindable(''), onchange, id = undefined } = $props();

	const uid = $props.id();
	const buttonId = $derived(id ?? `rt-select-${uid}`);
	let open = $state(false);
	const items = $derived(
		options.map((option) => (typeof option === 'string' ? { label: option } : option))
	);
	const selected = $derived(items.find((item) => item.label === value));
	let root = $state();
	let button = $state();

	function pick(option) {
		value = option;
		open = false;
		onchange?.(option);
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

<div class="rt-select" bind:this={root} {onfocusout}>
	<button
		bind:this={button}
		id={buttonId}
		type="button"
		class="rt-select__field"
		class:rt-select__field--open={open}
		aria-haspopup="listbox"
		aria-expanded={open}
		data-next
		{onkeydown}
		onclick={() => (open = !open)}
	>
		<span class="rt-select__label">{label}</span>
		<span class="rt-select__value">
			{#if selected?.icon}
				<span class="rt-select__icon" class:rt-select__icon--flip={selected.flip}>
					<Icon name={selected.icon} size={20} />
				</span>
			{/if}
			{value}
		</span>
		<span class="rt-select__chevron"><Icon name="chevron-down" size={20} /></span>
	</button>
	{#if open}
		<ul class="rt-select__menu" role="listbox" aria-label={label} {onkeydown}>
			{#each items as item (item.label)}
				<li>
					<button
						type="button"
						role="option"
						aria-selected={item.label === value}
						class="rt-select__option"
						onclick={() => pick(item.label)}
					>
						<span class="rt-select__value">
							{#if item.icon}
								<span class="rt-select__icon" class:rt-select__icon--flip={item.flip}>
									<Icon name={item.icon} size={20} />
								</span>
							{/if}
							{item.label}
						</span>
						{#if item.label === value}<Icon name="check" size={18} />{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.rt-select {
		position: relative;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-select__field {
		position: relative;
		width: 100%;
		height: 3.5rem;
		box-sizing: border-box;
		padding: 0 3.25rem 0 1rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: inherit;
		font: inherit;
		text-align: left;
		display: flex;
		flex-direction: column;
		justify-content: center;
		cursor: pointer;
		transition:
			border-color 0.12s ease-out,
			box-shadow 0.12s ease-out;
	}
	.rt-select__field--open,
	.rt-select__field:focus-visible {
		outline: none;
		border-color: var(--rt-blue);
		box-shadow: 0 0 0 1px var(--rt-blue);
	}

	.rt-select__value {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
	}

	.rt-select__icon {
		display: flex;
		color: var(--rt-ink-2);
	}
	.rt-select__icon--flip {
		transform: scaleX(-1);
	}

	.rt-select__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-select__chevron {
		position: absolute;
		right: 1.125rem;
		top: 1.125rem;
		display: flex;
		transition: transform 0.12s ease-out;
	}
	.rt-select__field--open .rt-select__chevron {
		transform: rotate(180deg);
	}

	.rt-select__menu {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 4);
		top: 4rem;
		left: 0;
		right: 0;
		margin: 0;
		padding: 0.5rem;
		list-style: none;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-select__option {
		width: 100%;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		display: flex;
		align-items: center;
		justify-content: space-between;
		cursor: pointer;
	}
	.rt-select__option[aria-selected='true'] {
		background: var(--rt-wash);
		font-weight: 600;
	}
	.rt-select__option:hover,
	.rt-select__option:focus-visible {
		outline: none;
		background: var(--rt-wash);
	}
</style>

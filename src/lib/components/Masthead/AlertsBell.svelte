<script>
	import Icon from '../Icon/Icon.svelte';
	import Sheet from '../Sheet/Sheet.svelte';

	let { alerts = 0, compact = false, onalerts, panel } = $props();

	const id = $props.id();
	let open = $state(false);
	let root = $state();
	let trigger = $state();

	const label = $derived(alerts ? `Notifications, ${alerts} new` : 'Notifications');

	function press() {
		if (panel) open = !open;
		else onalerts?.();
	}

	function close() {
		open = false;
	}

	function onkeydown(event) {
		if (event.key !== 'Escape' || !open) return;
		close();
		trigger?.focus();
	}

	function onfocusout(event) {
		if (event.relatedTarget && !root.contains(event.relatedTarget)) close();
	}
</script>

<svelte:window
	{onkeydown}
	onclick={(event) => {
		if (open && root && !event.composedPath().includes(root)) close();
	}}
/>

<div
	class="rt-alerts-bell"
	class:rt-alerts-bell--compact={compact}
	bind:this={root}
	{onfocusout}
>
	<button
		bind:this={trigger}
		type="button"
		class="rt-alerts-bell__button"
		aria-label={label}
		aria-expanded={panel ? open : undefined}
		aria-controls={panel && !compact && open ? id : undefined}
		onclick={press}
	>
		<Icon name="bell" size={20} />
		{#if alerts}<span class="rt-alerts-bell__dot" aria-hidden="true"></span>{/if}
	</button>
	{#if panel && compact}
		<Sheet bind:open label="Notifications">{@render panel(close, true)}</Sheet>
	{:else if panel && open}
		<div {id} class="rt-alerts-bell__panel" role="dialog" aria-label="Notifications">
			{@render panel(close, false)}
		</div>
	{/if}
</div>

<style>
	.rt-alerts-bell {
		position: relative;
		display: flex;
		flex: none;
	}
	.rt-alerts-bell__button {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.rt-alerts-bell__button[aria-expanded='true'] {
		background: var(--rt-wash);
	}
	.rt-alerts-bell__button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-alerts-bell__dot {
		position: absolute;
		top: 0.5625rem;
		right: 0.625rem;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-blue);
		box-shadow: 0 0 0 2px var(--rt-screen);
	}
	.rt-alerts-bell__panel {
		position: absolute;
		z-index: var(--rt-z-menu);
		top: calc(100% + 0.5rem);
		right: 0;
		box-sizing: border-box;
		width: 24rem;
		max-height: min(34rem, 75dvh);
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-alerts-bell--compact .rt-alerts-bell__button {
		width: 2rem;
		height: 2rem;
		background: var(--rt-wash);
	}
	.rt-alerts-bell--compact .rt-alerts-bell__button::after {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}
	.rt-alerts-bell--compact .rt-alerts-bell__dot {
		top: 0;
		right: 0;
	}
</style>

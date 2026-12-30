<script>
	import Icon from '../Icon/Icon.svelte';

	let { icon = 'check', message = '', time = '', href = '', onclick, action, onremove } = $props();
</script>

{#snippet body()}
	<span class="rt-notification__tile"><Icon name={icon} size={20} stroke={2.5} /></span>
	<span class="rt-notification__words">
		<b>{message}</b>
		{#if time}<span>{time}</span>{/if}
	</span>
{/snippet}

<div class="rt-notification">
	{#if href}
		<a class="rt-notification__main" {href} {onclick}>{@render body()}</a>
	{:else}
		<div class="rt-notification__main">{@render body()}</div>
	{/if}
	{#if action}{@render action()}{/if}
	{#if onremove}
		<button
			type="button"
			class="rt-notification__remove"
			aria-label="Remove: {message}"
			onclick={onremove}
		>
			<Icon name="x" size={20} />
		</button>
	{/if}
</div>

<style>
	.rt-notification {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-notification:has(a:active) {
		background: var(--rt-wash);
	}
	.rt-notification__main {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: var(--rt-space-3) 0;
		color: inherit;
		text-decoration: none;
	}
	.rt-notification__remove {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-notification__remove:hover {
			background: var(--rt-wash);
		}
	}
	.rt-notification__main:focus-visible,
	.rt-notification__remove:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-notification__tile {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 14px;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-notification__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-notification__words b {
		font-weight: 600;
	}
	.rt-notification__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

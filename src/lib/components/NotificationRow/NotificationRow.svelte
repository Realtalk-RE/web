<script>
	import Icon from '../Icon/Icon.svelte';

	let { icon = 'check', message = '', time = '', href = '' } = $props();
</script>

{#snippet body()}
	<span class="rt-notification__tile"><Icon name={icon} size={20} stroke={2.5} /></span>
	<span class="rt-notification__words">
		<b>{message}</b>
		{#if time}<span>{time}</span>{/if}
	</span>
{/snippet}

{#if href}
	<a class="rt-notification" {href}>{@render body()}</a>
{:else}
	<div class="rt-notification">{@render body()}</div>
{/if}

<style>
	.rt-notification {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-decoration: none;
	}
	a.rt-notification:active {
		background: var(--rt-wash);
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

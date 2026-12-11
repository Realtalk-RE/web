<script>
	import Icon from '../Icon/Icon.svelte';
	import { fade } from 'svelte/transition';
	let {
		message = '',
		duration = 7000,
		onclose,
		closeLabel = 'Dismiss',
		actionLabel = '',
		onaction
	} = $props();

	$effect(() => {
		if (!message || !duration || !onclose) return;
		const timer = setTimeout(onclose, duration);
		return () => clearTimeout(timer);
	});
</script>

{#if message}
	<p class="rt-toast" role="status" transition:fade={{ duration: 200 }}>
		<span class="rt-toast__message">{message}</span>
		{#if actionLabel && onaction}
			<button type="button" class="rt-toast__close" onclick={onaction}>{actionLabel}</button>
			{#if onclose}
				<button type="button" class="rt-toast__x" onclick={onclose} aria-label={closeLabel}>
					<Icon name="x" size={12} stroke={2.6} />
				</button>
			{/if}
		{:else if onclose}
			<button type="button" class="rt-toast__close" onclick={onclose} aria-label={closeLabel}>
				Got it
			</button>
		{/if}
	</p>
{/if}

<style>
	.rt-toast {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		max-width: min(32rem, 100%);
		box-sizing: border-box;
		margin: 0;
		padding: 0.625rem 0.625rem 0.625rem 1rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		position: relative;
	}
	.rt-toast__message {
		flex: 1;
		min-width: 0;
	}
	.rt-toast__close {
		flex: none;
		padding: 0.25rem 0.75rem;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: inherit;
		font-size: var(--rt-meta-size);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-toast__x {
		position: absolute;
		top: 0;
		right: 0;
		translate: 50% -50%;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
		cursor: pointer;
	}
</style>

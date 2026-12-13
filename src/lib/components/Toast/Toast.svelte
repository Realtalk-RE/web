<script>
	import { fade } from 'svelte/transition';
	let { message = '', duration = 7000, onclose, actionLabel = '', onaction } = $props();

	$effect(() => {
		if (!message || !duration || !onclose) return;
		const timer = setTimeout(onclose, duration);
		return () => clearTimeout(timer);
	});
</script>

<div class="rt-toast-region" role="status">
	{#if message}
		<p class="rt-toast" transition:fade={{ duration: 200 }}>
			<span class="rt-toast__message">{message}</span>
			{#if actionLabel && onaction}
				<button type="button" class="rt-toast__close" onclick={onaction}>{actionLabel}</button>
			{:else if onclose}
				<button type="button" class="rt-toast__close" onclick={onclose}>Got it</button>
			{/if}
		</p>
	{/if}
</div>

<style>
	.rt-toast-region {
		display: contents;
	}
	.rt-toast {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		max-width: min(32rem, 100%);
		box-sizing: border-box;
		margin: 0;
		padding: 0.5rem 0.5rem 0.5rem 1rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-toast__message {
		flex: 1;
		min-width: 0;
	}
	.rt-toast__close {
		position: relative;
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
	.rt-toast__close::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100%, 2.75rem);
		height: 2.75rem;
		translate: -50% -50%;
	}
</style>

<script>
	import { signInHref } from '#lib/auth';
	import Button from '#lib/components/Button/Button.svelte';

	let { text = 'Sign in to join the conversation.' } = $props();
</script>

<div class="sign-in-prompt">
	<p class="sign-in-prompt__text">{text}</p>
	<Button href={signInHref()} variant="primary" size="compact">Sign in to join</Button>
</div>

<style>
	.sign-in-prompt {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding-block: var(--rt-space-3);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		border-bottom: 1px solid var(--rt-line);
	}
	.sign-in-prompt__text {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
</style>

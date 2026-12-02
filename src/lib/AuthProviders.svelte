<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ProviderMark from '#lib/components/ProviderMark/ProviderMark.svelte';

	let { onprovider } = $props();
</script>

<div class="auth-providers">
	<Button
		variant="outline"
		size="large"
		shape="squircle"
		onclick={() => onprovider?.('oauth_google')}
	>
		<ProviderMark provider="google" />
		Continue with Google
	</Button>
	<Button
		variant="outline"
		size="large"
		shape="squircle"
		onclick={() => onprovider?.('oauth_facebook')}
	>
		<ProviderMark provider="facebook" />
		Continue with Facebook
	</Button>
</div>

<p class="auth-providers__divider" aria-hidden="true"><span>or</span></p>

<style>
	.auth-providers {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.auth-providers :global(.rt-button) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.625rem;
		width: 100%;
	}
	.auth-providers__divider {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0.5rem 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.auth-providers__divider::before,
	.auth-providers__divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rt-line);
	}
</style>

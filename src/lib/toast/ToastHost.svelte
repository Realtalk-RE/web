<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Toast from '#lib/components/Toast/Toast.svelte';
	import { toasts, dismiss } from '#lib/toast/toast.svelte.js';

	const DURATION_MS = 4000;
	const ACTIVITY_HREF = '/me/profile?tab=activity';

	const toast = $derived(toasts.current);
	const canOpenActivity = $derived(toast?.record !== false && page.url.pathname !== '/me/profile');

	function openActivity() {
		dismiss();
		goto(ACTIVITY_HREF);
	}
</script>

<div class="toast-host">
	{#key toast?.id}
		<Toast
			message={toast?.message ?? ''}
			duration={DURATION_MS}
			onclose={dismiss}
			actionLabel={canOpenActivity ? 'Activity' : ''}
			onaction={canOpenActivity ? openActivity : undefined}
		/>
	{/key}
</div>

<style>
	.toast-host {
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(var(--app-tab-bar-space, 0px) + var(--rt-space-4));
		z-index: 80;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}
	.toast-host > :global(*) {
		pointer-events: auto;
	}
</style>

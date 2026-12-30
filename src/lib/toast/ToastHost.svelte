<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Toast from '#lib/components/Toast/Toast.svelte';
	import { toasts, dismiss } from '#lib/toast/toast.svelte.js';

	const DURATION_MS = 30000;
	const ACTIVITY_HREF = '/me/profile?tab=activity';

	const toast = $derived(toasts.current);
	const canOpenActivity = $derived(toast?.record !== false && page.url.pathname !== '/me/profile');

	const ownAction = $derived(toast?.actionLabel && toast?.href ? toast : null);

	$effect(() => {
		if (!toast) return;
		const timer = setTimeout(dismiss, DURATION_MS);
		return () => clearTimeout(timer);
	});

	function openActivity() {
		const href = ownAction ? ownAction.href : ACTIVITY_HREF;
		dismiss();
		goto(href);
	}
</script>

<div class="toast-host" class:toast-host--top={toast?.icon === 'bell'}>
	<Toast
		message={toast?.message ?? ''}
		duration={0}
		onclose={dismiss}
		actionLabel={ownAction ? ownAction.actionLabel : canOpenActivity ? 'Activity' : ''}
		onaction={ownAction || canOpenActivity ? openActivity : undefined}
	/>
</div>

<style>
	.toast-host {
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(var(--app-bottom-space, 0px) + var(--rt-space-4));
		z-index: var(--rt-z-toast);
		display: flex;
		justify-content: center;
		box-sizing: border-box;
		padding: 0 var(--rt-gutter);
		pointer-events: none;
	}
	.toast-host > :global(*) {
		pointer-events: auto;
	}
	@media (min-width: 768px) {
		.toast-host--top {
			top: calc(var(--header-bottom, 0px) + var(--rt-space-4));
			bottom: auto;
			justify-content: flex-end;
		}
	}
	@media (max-width: 767px) {
		.toast-host {
			top: calc(env(safe-area-inset-top) + var(--rt-space-4));
			bottom: auto;
		}
	}
</style>

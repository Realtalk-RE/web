<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		open = $bindable(false),
		title,
		message = '',
		confirmLabel = 'Delete',
		pendingLabel = '',
		cancelLabel = 'Cancel',
		tone = 'destructive',
		icon = tone === 'destructive' ? 'trash' : 'info',
		pending = false,
		error = '',
		returnFocus = null,
		onconfirm,
		oncancel
	} = $props();

	const KEEP_OPEN = false;

	const uid = $props.id();
	const titleId = `rt-confirm-title-${uid}`;
	const messageId = `rt-confirm-message-${uid}`;

	let dialog = $state();
	let running = $state(false);
	let opener = null;

	const busy = $derived(pending || running);

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			opener = document.activeElement;
			dialog.showModal();
			dialog.querySelector('[data-confirm-cancel]')?.focus();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	function restoreFocus() {
		const target = [returnFocus, opener].find(
			(element) => element instanceof HTMLElement && element.isConnected
		);
		target?.focus();
		opener = null;
	}

	function cancel() {
		if (busy) return;
		open = false;
		oncancel?.();
	}

	async function confirm() {
		if (busy) return;
		const outcome = onconfirm?.();
		if (!(outcome instanceof Promise)) {
			if (outcome !== KEEP_OPEN) open = false;
			return;
		}
		running = true;
		try {
			if ((await outcome) !== KEEP_OPEN) open = false;
		} finally {
			running = false;
		}
	}

	function handleCancelEvent(event) {
		event.preventDefault();
		cancel();
	}

	function handleClose() {
		if (open) {
			open = false;
			oncancel?.();
		}
		restoreFocus();
	}

	function handleBackdropClick(event) {
		if (event.target === dialog) cancel();
	}
</script>

<dialog
	bind:this={dialog}
	class="rt-confirm"
	aria-labelledby={titleId}
	aria-describedby={message ? messageId : undefined}
	aria-busy={busy}
	oncancel={handleCancelEvent}
	onclose={handleClose}
	onclick={handleBackdropClick}
>
	<div class="rt-confirm__sheet">
		{#if icon}
			<span class="rt-confirm__icon rt-confirm__icon--{tone}">
				<Icon name={icon} size={24} />
			</span>
		{/if}
		<h2 class="rt-confirm__title" id={titleId}>{title}</h2>
		{#if message}
			<p class="rt-confirm__message" id={messageId}>{message}</p>
		{/if}
		{#if error}
			<p class="rt-confirm__error" role="alert">{error}</p>
		{/if}
		<div class="rt-confirm__actions">
			<Button variant="outline" data-confirm-cancel disabled={busy} onclick={cancel}>
				{cancelLabel}
			</Button>
			<Button
				variant={tone === 'destructive' ? 'destructive' : 'primary'}
				data-confirm-go
				aria-disabled={busy}
				onclick={confirm}
			>
				{busy && pendingLabel ? pendingLabel : confirmLabel}
			</Button>
		</div>
	</div>
</dialog>

<style>
	.rt-confirm {
		width: min(25rem, calc(100vw - 2rem));
		max-width: none;
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		border: 0;
		overflow: visible;
		background: transparent;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-confirm::backdrop {
		background: color-mix(in srgb, var(--rt-screen) 86%, transparent);
	}

	.rt-confirm__sheet {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		box-sizing: border-box;
		max-height: calc(100dvh - 2rem);
		overflow-y: auto;
		padding: 2rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		text-align: center;
	}

	.rt-confirm__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3.5rem;
		height: 3.5rem;
		margin-bottom: 0.5rem;
		border-radius: 50%;
	}
	.rt-confirm__icon--destructive {
		background: color-mix(in srgb, var(--rt-error) 10%, transparent);
		color: var(--rt-error);
	}
	.rt-confirm__icon--default {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}

	.rt-confirm__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		text-wrap: balance;
	}
	.rt-confirm__message {
		margin: 0;
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}
	.rt-confirm__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}

	.rt-confirm__actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
		gap: 0.5rem;
		align-self: stretch;
		margin-top: 1rem;
	}
	.rt-confirm__actions :global([data-confirm-go][aria-disabled='true']) {
		cursor: progress;
		opacity: var(--rt-disabled-opacity);
	}

	@media (max-width: 30rem) {
		.rt-confirm__sheet {
			padding: 1.5rem;
		}
		.rt-confirm__actions {
			grid-template-columns: 1fr;
		}
		.rt-confirm__actions :global([data-confirm-go]) {
			order: -1;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-confirm[open] .rt-confirm__sheet {
			animation: rt-confirm-in var(--rt-motion, var(--rt-motion)) var(--rt-motion-ease-out, ease-out);
		}
		.rt-confirm[open]::backdrop {
			animation: rt-confirm-fade var(--rt-motion) ease-out;
		}
	}
	@keyframes rt-confirm-in {
		from {
			opacity: 0;
			transform: translateY(0.5rem) scale(0.98);
		}
	}
	@keyframes rt-confirm-fade {
		from {
			opacity: 0;
		}
	}
</style>

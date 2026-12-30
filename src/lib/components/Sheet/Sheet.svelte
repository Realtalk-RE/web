<script>
	let {
		open = $bindable(false),
		modal = true,
		label = '',
		closeLabel = '',
		tone = 'paper',
		fit = false,
		tall = false,
		placement = 'auto',
		onclose,
		children
	} = $props();

	const EXIT_MS = 240;

	let dialog = $state();
	let leaving = $state(false);
	const drawer = $derived(placement === 'left');

	$effect(() => {
		if (!modal || !dialog) return;
		if (open && !dialog.open) {
			dialog.showModal();
			dialog.scrollTop = 0;
			document.activeElement?.blur();
		}
		else if (!open && dialog.open) dialog.close();
	});

	$effect(() => {
		if (!drawer || !open) return;
		return () => (leaving = true);
	});

	$effect(() => {
		if (!leaving) return;
		const timer = setTimeout(() => (leaving = false), EXIT_MS);
		return () => clearTimeout(timer);
	});

	function dismiss() {
		open = false;
		onclose?.();
	}

	function dismissFromBackdrop(event) {
		if (event.target === dialog) dismiss();
	}
</script>

{#if modal}
	<dialog
		bind:this={dialog}
		class="rt-sheet rt-sheet--{tone}"
		class:rt-sheet--fit={fit}
		class:rt-sheet--tall={tall}
		class:rt-sheet--center={placement === 'center'}
		class:rt-sheet--left={drawer}
		class:rt-sheet--full={placement === 'full'}
		aria-label={label || undefined}
		onclose={dismiss}
		onclick={dismissFromBackdrop}
	>
		{#if open || leaving}
			<span class="rt-sheet__grab" aria-hidden="true"></span>
			{@render children?.()}
		{/if}
	</dialog>
{:else}
	<div
		class="rt-sheet rt-sheet--docked rt-sheet--{tone}"
		class:rt-sheet--open={open}
		role="dialog"
		aria-label={label || undefined}
		inert={!open}
	>
		<div class="rt-sheet__bar">
			<span class="rt-sheet__grab" aria-hidden="true"></span>
			{#if closeLabel}
				<button type="button" class="rt-sheet__close" onclick={dismiss}>{closeLabel}</button>
			{/if}
		</div>
		{@render children?.()}
	</div>
{/if}

<style>
	.rt-sheet {
		box-sizing: border-box;
		width: min(30rem, calc(100% - 2rem));
		max-width: none;
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		overflow: auto;
		overscroll-behavior: contain;
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
	}
	.rt-sheet--wash {
		background: var(--rt-wash);
	}
	.rt-sheet--fit {
		width: fit-content;
		height: fit-content;
		max-width: calc(100% - 2rem);
	}
	.rt-sheet[open] {
		animation: rt-sheet-in var(--rt-motion-slow) var(--rt-motion-ease) both;
	}
	.rt-sheet--center[open] {
		transform-origin: center;
		animation: rt-sheet-pop var(--rt-motion) var(--rt-motion-ease) both;
	}
	.rt-sheet--center[open]::backdrop {
		animation: rt-sheet-fade var(--rt-motion) ease-out;
	}
	.rt-sheet::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 32%, transparent);
	}
	dialog.rt-sheet--left {
		width: min(18rem, calc(100% - 2rem));
		height: calc(100dvh - 1rem);
		max-height: none;
		margin: var(--rt-space-2) auto var(--rt-space-2) var(--rt-space-2);
		border-radius: var(--rt-radius-squircle-24);
		background: color-mix(in srgb, var(--rt-paper) 80%, transparent);
		-webkit-backdrop-filter: blur(24px) saturate(180%);
		backdrop-filter: blur(24px) saturate(180%);
	}
	dialog.rt-sheet--left[open] {
		animation: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		dialog.rt-sheet--left,
		dialog.rt-sheet--left::backdrop {
			transition:
				translate var(--rt-motion) ease-in,
				opacity var(--rt-motion) ease-in,
				overlay var(--rt-motion) allow-discrete,
				display var(--rt-motion) allow-discrete;
		}
		dialog.rt-sheet--left:not([open]) {
			translate: calc(-100% - 1rem) 0;
		}
		dialog.rt-sheet--left[open] {
			transition-duration: var(--rt-motion-slow);
			transition-timing-function: var(--rt-motion-ease-out);
		}
		dialog.rt-sheet--left:not([open])::backdrop {
			opacity: 0;
		}
		@starting-style {
			dialog.rt-sheet--left[open] {
				translate: calc(-100% - 1rem) 0;
			}
			dialog.rt-sheet--left[open]::backdrop {
				opacity: 0;
			}
		}
	}
	:global([data-theme='dark']) .rt-sheet::backdrop {
		background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-sheet::backdrop {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}

	.rt-sheet__grab {
		display: none;
		flex: none;
		width: 2.5rem;
		height: 0.3125rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 22%, transparent);
	}
	.rt-sheet__bar {
		position: relative;
		display: none;
		align-items: center;
		justify-content: center;
		min-height: 2.75rem;
	}
	.rt-sheet__close {
		position: absolute;
		right: var(--rt-space-4);
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 0;
		background: transparent;
		color: var(--rt-blue-text);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	.rt-sheet--docked {
		position: fixed;
		inset: auto 0 0;
		z-index: var(--rt-z-modal);
		width: 100%;
		max-height: 88dvh;
		margin: 0;
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		box-shadow:
			0 -1px 0 var(--rt-line),
			var(--rt-shadow-lift);
		padding-bottom: calc(var(--rt-space-4) + env(safe-area-inset-bottom));
		transform: translateY(105%);
		visibility: hidden;
		transition:
			transform var(--rt-motion-slow) var(--rt-motion-ease),
			visibility 0s linear 380ms;
	}
	.rt-sheet--docked.rt-sheet--open {
		transform: none;
		visibility: visible;
		transition:
			transform var(--rt-motion-slow) var(--rt-motion-ease),
			visibility 0s;
	}
	.rt-sheet--docked .rt-sheet__bar {
		display: flex;
	}
	.rt-sheet--docked .rt-sheet__grab {
		display: block;
	}

	@media (max-width: 40rem) {
		dialog.rt-sheet {
			width: 100%;
			max-width: none;
			max-height: 92dvh;
			margin: auto 0 0;
			border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
			padding-bottom: env(safe-area-inset-bottom);
		}
		dialog.rt-sheet--tall {
			height: 90dvh;
			max-height: 90dvh;
		}
		dialog.rt-sheet[open] {
			animation-name: rt-sheet-up;
		}
		dialog.rt-sheet[open] > .rt-sheet__grab {
			display: block;
			margin: var(--rt-space-3) auto 0;
		}
		dialog.rt-sheet--center {
			width: calc(100% - 2rem);
			max-height: calc(100dvh - 2rem);
			margin: auto;
			border-radius: var(--rt-radius-squircle-40);
			padding-bottom: 0;
		}
		dialog.rt-sheet--center[open] {
			animation-name: rt-sheet-pop;
		}
		dialog.rt-sheet--center[open] > .rt-sheet__grab {
			display: none;
		}
	}

	dialog.rt-sheet--full {
		width: calc(100% - 2rem);
		height: calc(100dvh - var(--rt-space-3));
		max-height: none;
		margin: var(--rt-space-3) auto 0;
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
	}
	:global(html:has(dialog.rt-sheet--full[open])) {
		overflow-y: hidden;
	}
	dialog.rt-sheet--full[open] {
		animation-name: rt-sheet-up;
	}
	dialog.rt-sheet--full[open]::backdrop {
		animation: rt-sheet-fade var(--rt-motion) ease-out;
	}
	@media (max-width: 40rem) {
		dialog.rt-sheet--full {
			width: 100%;
		}
		dialog.rt-sheet--full[open] > .rt-sheet__grab {
			display: none;
		}
	}

	@keyframes rt-sheet-in {
		from {
			opacity: 0;
			transform: translateY(1rem) scale(0.96);
		}
	}
	@keyframes rt-sheet-pop {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}
	@keyframes rt-sheet-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes rt-sheet-up {
		from {
			transform: translateY(100%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-sheet[open],
		dialog.rt-sheet[open],
		dialog.rt-sheet--center[open],
		dialog.rt-sheet--full[open],
		dialog.rt-sheet--full[open]::backdrop,
		.rt-sheet--center[open]::backdrop {
			animation: none;
		}
		.rt-sheet--docked,
		.rt-sheet--docked.rt-sheet--open {
			transition: none;
		}
	}
</style>

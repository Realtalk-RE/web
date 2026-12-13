<script>
	import { cubicOut } from 'svelte/easing';
	import Icon from '../Icon/Icon.svelte';
	import Button from '../Button/Button.svelte';

	let {
		open = false,
		title = '',
		variant = 'desktop',
		saving = false,
		error = '',
		saveLabel = 'Save',
		onclose,
		onsave,
		art,
		children
	} = $props();

	const BACKDROP_BLUR_PX = 8;
	const VEIL_MS = 260;
	const RISE_MS = 340;
	const DESKTOP_START_SCALE = 0.96;
	const DESKTOP_START_SHIFT_PX = 12;

	const uid = $props.id();
	const titleId = `rt-edit-sheet-${uid}`;
	let sheet = $state(null);

	function prefersReducedMotion() {
		return (
			typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
	}

	function veil() {
		return {
			duration: prefersReducedMotion() ? 0 : VEIL_MS,
			easing: cubicOut,
			css: (t) =>
				`opacity: ${t}; backdrop-filter: blur(${t * BACKDROP_BLUR_PX}px); -webkit-backdrop-filter: blur(${t * BACKDROP_BLUR_PX}px);`
		};
	}

	function rise() {
		const desktop = variant === 'desktop';
		return {
			duration: prefersReducedMotion() ? 0 : RISE_MS,
			easing: cubicOut,
			css: (t, u) =>
				desktop
					? `opacity: ${t}; transform: translateY(${u * DESKTOP_START_SHIFT_PX}px) scale(${DESKTOP_START_SCALE + (1 - DESKTOP_START_SCALE) * t});`
					: `transform: translateY(${u * 100}%);`
		};
	}

	$effect(() => {
		if (!open) return;
		const root = document.documentElement;
		const previousOverflow = root.style.overflow;
		const returnFocusTo = document.activeElement;
		root.style.overflow = 'hidden';
		return () => {
			root.style.overflow = previousOverflow;
			if (returnFocusTo instanceof HTMLElement) returnFocusTo.focus();
		};
	});

	$effect(() => {
		if (!open || !sheet) return;
		const firstField = sheet.querySelector('input, textarea');
		(firstField ?? sheet).focus();
	});

	function closeOnEscape(event) {
		if (open && event.key === 'Escape') onclose?.();
	}

	function submit(event) {
		event.preventDefault();
		if (!saving) onsave?.();
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

{#if open}
	<div class="rt-edit-sheet-overlay rt-edit-sheet-overlay--{variant}">
		<button
			type="button"
			class="rt-edit-sheet-overlay__scrim"
			aria-label="Close"
			tabindex="-1"
			onclick={onclose}
			transition:veil
		></button>
		<div
			class="rt-edit-sheet rt-edit-sheet--{variant}"
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			tabindex="-1"
			bind:this={sheet}
			transition:rise
		>
			<form class="rt-edit-sheet__form" onsubmit={submit}>
			<header class="rt-edit-sheet__head">
				<h2 class="rt-edit-sheet__title" id={titleId}>{title}</h2>
				<button type="button" class="rt-edit-sheet__close" onclick={onclose} aria-label="Close">
					<Icon name="x" size={20} />
				</button>
			</header>
			{#if art}
				<div class="rt-edit-sheet__art">{@render art()}</div>
			{/if}
			<div class="rt-edit-sheet__body">
				{@render children?.()}
				{#if error}<span class="rt-edit-sheet__error" role="alert">{error}</span>{/if}
			</div>
			<footer class="rt-edit-sheet__foot">
				<Button variant="outline" onclick={onclose}>Cancel</Button>
				<Button variant="secondary" type="submit" disabled={saving}>
					{saving ? 'Saving…' : saveLabel}
				</Button>
			</footer>
			</form>
		</div>
	</div>
{/if}

<style>
	.rt-edit-sheet-overlay {
		position: fixed;
		inset: 0;
		z-index: var(--rt-z-modal);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}
	.rt-edit-sheet-overlay--desktop {
		display: grid;
		place-items: center;
		padding: 2rem 1rem;
		box-sizing: border-box;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}
	.rt-edit-sheet-overlay__scrim {
		position: fixed;
		inset: 0;
		padding: 0;
		border: 0;
		background: color-mix(in srgb, var(--rt-ink) 28%, transparent);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		cursor: default;
	}
	:global([data-theme='dark']) .rt-edit-sheet-overlay__scrim {
		background: color-mix(in srgb, #000000 62%, transparent);
		backdrop-filter: blur(14px) saturate(0.8);
		-webkit-backdrop-filter: blur(14px) saturate(0.8);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-edit-sheet-overlay__scrim {
			background: color-mix(in srgb, #000000 62%, transparent);
			backdrop-filter: blur(14px) saturate(0.8);
			-webkit-backdrop-filter: blur(14px) saturate(0.8);
		}
	}

	.rt-edit-sheet {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		corner-shape: var(--rt-corner-shape);
		outline: none;
	}
	.rt-edit-sheet--desktop {
		width: 30rem;
		max-width: 100%;
		border-radius: var(--rt-radius-squircle-40);
	}
	.rt-edit-sheet--mobile {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		max-height: calc(100dvh - 2.5rem);
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		padding-bottom: env(safe-area-inset-bottom);
	}

	.rt-edit-sheet__form {
		display: flex;
		flex-direction: column;
		min-height: 0;
		max-height: inherit;
	}

	.rt-edit-sheet__head {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 2.75rem;
		align-items: center;
		gap: 1rem;
		padding: 1.5rem 1.5rem 0.5rem 2rem;
	}
	.rt-edit-sheet__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-edit-sheet__close {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-edit-sheet__close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-edit-sheet__art {
		display: flex;
		justify-content: center;
		padding: 1.5rem 2rem 0.5rem;
	}

	.rt-edit-sheet__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1rem 2rem;
		overflow-y: auto;
	}
	.rt-edit-sheet__error {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}

	.rt-edit-sheet__foot {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		padding: 0.5rem 2rem 2rem;
	}
</style>

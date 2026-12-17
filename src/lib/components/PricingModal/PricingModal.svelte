<script>
	import { cubicOut } from 'svelte/easing';
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import Button from '../Button/Button.svelte';

	let {
		variant = 'desktop',
		overlay = false,
		open = true,
		billing = $bindable('monthly'),
		price = '',
		rows = [],
		features = [],
		note = 'Badges stay free on every plan. Nobody can pay for a check mark.',
		cancelNote = 'Cancel in one click. We remind you 3 days before you’re charged.',
		busy = false,
		error = '',
		onstart,
		onrestore,
		onclose
	} = $props();

	const BACKDROP_BLUR_PX = 8;
	const VEIL_MS = 260;
	const RISE_MS = 340;
	const DESKTOP_START_SCALE = 0.96;
	const DESKTOP_START_SHIFT_PX = 12;

	const startLabel = $derived(
		busy ? 'Opening checkout…' : price ? `Start Plus · ${price}` : 'Start Plus'
	);
	const showing = $derived(overlay && open);

	const billingOptions = [
		{ id: 'monthly', label: 'Monthly' },
		{ id: 'yearly', label: 'Yearly' }
	];

	let frame = $state(null);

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
		if (!showing) return;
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
		if (showing && frame) frame.querySelector('[role="dialog"]')?.focus();
	});

	function closeOnEscape(event) {
		if (showing && event.key === 'Escape') onclose?.();
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

{#snippet cell(value, plus)}
	{#if value === true}
		<Icon name="check" size={18} stroke={2.5} label="Included" />
	{:else if value === false}
		<span aria-label="Not included">—</span>
	{:else}
		{value}
	{/if}
{/snippet}

{#snippet dialog()}
	{#if variant === 'desktop'}
		<div
			class="rt-pricing rt-pricing--desktop"
			class:rt-pricing--page={!overlay}
			role="dialog"
			aria-label="Pick your plan"
			aria-modal={overlay || undefined}
			tabindex="-1"
		>
			{#if onclose}
				<button type="button" class="rt-pricing__close" onclick={onclose} aria-label="Close">
					<Icon name="x" size={20} />
				</button>
			{/if}
			<div class="rt-pricing__head">
				<h2 class="rt-pricing__title">
					Pick your plan{#if price}<span class="rt-pricing__title-price">{price}</span>{/if}
				</h2>
				<span class="rt-pricing__soft">One flat price. No per-door fees, no add-ons.</span>
			</div>
			<div class="rt-pricing__billing">
				<SegmentedControl
					label="Billing"
					size="compact"
					options={billingOptions}
					active={billing}
					onchange={(id) => (billing = id)}
				/>
			</div>
			<div class="rt-pricing__table" role="table" aria-label="Free and Plus">
				<span role="columnheader"></span>
				<span class="rt-pricing__col-head" role="columnheader"><b>Free</b><span>$0</span></span>
				<span
					class="rt-pricing__col-head rt-pricing__plus rt-pricing__plus--top"
					role="columnheader"
				>
					<b>Plus</b><span>{price}</span>
				</span>
				{#each rows as row, i (row.label)}
					<span class="rt-pricing__cell" role="rowheader">{row.label}</span>
					<span class="rt-pricing__cell rt-pricing__free" role="cell">{@render cell(row.free)}</span
					>
					<span
						class="rt-pricing__cell rt-pricing__plus"
						class:rt-pricing__plus--bottom={i === rows.length - 1}
						role="cell"
					>
						{@render cell(row.plus)}
					</span>
				{/each}
			</div>
			<div class="rt-pricing__foot">
				<span class="rt-pricing__note">{note}</span>
				<span class="rt-pricing__actions">
					<Button variant="primary" onclick={onstart} disabled={busy}>{startLabel}</Button>
					{#if error}<span class="rt-pricing__error" role="alert">{error}</span>{/if}
				</span>
			</div>
		</div>
	{:else}
		<div
			class="rt-pricing rt-pricing--mobile"
			class:rt-pricing--page={!overlay}
			role="dialog"
			aria-label="RealTalk Plus"
			aria-modal={overlay || undefined}
			tabindex="-1"
		>
			{#if onclose || onrestore}
				<div class="rt-pricing__bar">
					{#if onclose}
						<button
							type="button"
							class="rt-pricing__icon-button"
							onclick={onclose}
							aria-label="Close"
						>
							<Icon name="x" size={22} />
						</button>
					{:else}
						<span></span>
					{/if}
					{#if onrestore}
						<button type="button" class="rt-pricing__restore" onclick={onrestore}>Restore</button>
					{/if}
				</div>
			{/if}
			<div class="rt-pricing__scroll">
				<div class="rt-pricing__hero">
					<span class="rt-pricing__glow"><Logo kind="tile" size={64} /></span>
					<h2 class="rt-pricing__title">
						RealTalk Plus{#if price}<span class="rt-pricing__title-price">{price}</span>{/if}
					</h2>
					<span class="rt-pricing__soft">One flat price. Every tool your doors need.</span>
				</div>
				<SegmentedControl
					label="Billing"
					tone="outlined"
					options={billingOptions}
					active={billing}
					onchange={(id) => (billing = id)}
				/>
				<ul class="rt-pricing__features">
					{#each features as feature (feature.title)}
						<li>
							<span class="rt-pricing__tile-frame">
								<span class="rt-pricing__tile"><Icon name={feature.icon} stroke={1.75} /></span>
							</span>
							<span class="rt-pricing__feature-words">
								<b>{feature.title}</b>
								<span>{feature.subtitle}</span>
							</span>
							{#if feature.soon}<span class="rt-pricing__soon">Soon</span>{/if}
						</li>
					{/each}
				</ul>
			</div>
			<div class="rt-pricing__sticky">
				<button type="button" class="rt-pricing__cta" onclick={onstart} disabled={busy}>
					{startLabel}
				</button>
				{#if error}
					<span class="rt-pricing__error rt-pricing__note--center" role="alert">{error}</span>
				{/if}
				<span class="rt-pricing__note rt-pricing__note--center">{cancelNote}</span>
			</div>
		</div>
	{/if}
{/snippet}

{#if !overlay}
	{@render dialog()}
{:else if open}
	<div class="rt-pricing-overlay rt-pricing-overlay--{variant}">
		<button
			type="button"
			class="rt-pricing-overlay__scrim"
			aria-label="Close"
			tabindex="-1"
			onclick={onclose}
			transition:veil
		></button>
		<div class="rt-pricing-overlay__frame" bind:this={frame} transition:rise>
			{@render dialog()}
		</div>
	</div>
{/if}

<style>
	.rt-pricing {
		position: relative;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-pricing__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-pricing__title-price {
		display: block;
	}
	.rt-pricing__soft {
		color: var(--rt-ink-2);
	}
	.rt-pricing__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-pricing button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	/* Desktop dialog */
	.rt-pricing--desktop {
		width: 45rem;
		max-width: 100%;
		box-sizing: border-box;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-pricing--mobile.rt-pricing--page {
		height: auto;
		background: none;
	}
	.rt-pricing--page .rt-pricing__scroll {
		padding: 0;
	}
	.rt-pricing--page .rt-pricing__sticky {
		padding: var(--rt-space-5) 0 0;
		background: none;
	}
	.rt-pricing--desktop.rt-pricing--page {
		box-shadow: none;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-card);
	}
	.rt-pricing__close {
		position: absolute;
		top: 1.25rem;
		right: 1.25rem;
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
	.rt-pricing__head {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		text-align: center;
	}
	.rt-pricing__billing {
		align-self: center;
		width: 20rem;
		max-width: 100%;
	}

	.rt-pricing__table {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 7.5rem 7.5rem;
		align-items: end;
		column-gap: 1rem;
	}
	.rt-pricing__col-head {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		padding: 1rem 0 0.75rem;
	}
	.rt-pricing__col-head span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-pricing__cell {
		padding: 0.75rem 0;
		border-top: 1px solid var(--rt-line);
	}
	.rt-pricing__free {
		text-align: center;
		color: var(--rt-ink-2);
	}
	/* Plus: one Blue wash band down the column, rounded at both ends. */
	.rt-pricing__plus {
		background: color-mix(in srgb, var(--rt-blue) 8%, transparent);
		color: var(--rt-blue-text);
		font-weight: 600;
		text-align: center;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.rt-pricing__plus--top {
		border-radius: var(--rt-radius-squircle-24) var(--rt-radius-squircle-24) 0 0;
	}
	.rt-pricing__plus--top b {
		color: var(--rt-blue-text);
	}
	.rt-pricing__plus--bottom {
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
	}
	.rt-pricing__free :global(svg) {
		color: var(--rt-ink-2);
	}

	.rt-pricing__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-pricing__foot .rt-pricing__note {
		flex: 1 1 12rem;
		max-width: 18.75rem;
	}
	.rt-pricing__actions {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--rt-space-2);
	}
	/* Mobile sheet */
	.rt-pricing--mobile {
		height: 100%;
		display: flex;
		flex-direction: column;
		background: var(--rt-screen);
	}
	.rt-pricing__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 3rem 0.75rem 0;
	}
	.rt-pricing__icon-button {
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
	.rt-pricing__restore {
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-pricing__scroll {
		flex: 1;
		overflow-y: auto;
		padding: 0.5rem var(--rt-gutter) 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.rt-pricing__hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		text-align: center;
	}
	.rt-pricing__hero .rt-pricing__title {
		margin-top: 0.5rem;
	}
	/* The one glow in the system: the Plus tile, in Blue. */
	.rt-pricing__glow {
		display: flex;
		border-radius: 1.25rem;
		box-shadow: 0 12px 32px color-mix(in srgb, var(--rt-blue) 35%, transparent);
	}

	.rt-pricing__features {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rt-pricing__features li {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: var(--rt-space-2) 0.5rem;
	}
	.rt-pricing__tile-frame {
		flex: none;
		padding: var(--rt-space-1);
		background: var(--rt-paper);
		border-radius: 1.1875rem;
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-pricing__tile {
		width: 3rem;
		height: 3rem;
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-pricing__feature-words {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.rt-pricing__feature-words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-pricing__soon {
		height: 1.625rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}

	.rt-pricing__sticky {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: 1rem 1rem 2rem;
		background: linear-gradient(to bottom, transparent, var(--rt-paper) 30%);
	}
	/* Full-width cta at the sheet's edge: radius 40 − its 16px inset. */
	.rt-pricing__cta {
		height: 3.25rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-pricing__note--center {
		text-align: center;
	}
	.rt-pricing__error {
		font-size: var(--rt-small-size);
		line-height: var(--rt-small-line);
		color: var(--rt-error);
	}
	.rt-pricing:focus {
		outline: none;
	}

	.rt-pricing-overlay {
		position: fixed;
		inset: 0;
		z-index: var(--rt-z-modal);
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}
	.rt-pricing-overlay__scrim {
		position: fixed;
		inset: 0;
		padding: 0;
		border: 0;
		background: color-mix(in srgb, var(--rt-ink) 28%, transparent);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		cursor: default;
	}
	.rt-pricing-overlay--desktop {
		display: grid;
		place-items: center;
		padding: 2rem 1rem;
		box-sizing: border-box;
	}
	.rt-pricing-overlay__frame {
		position: relative;
		max-width: 100%;
	}
	.rt-pricing-overlay--mobile .rt-pricing-overlay__frame {
		position: fixed;
		inset: 0;
	}
</style>

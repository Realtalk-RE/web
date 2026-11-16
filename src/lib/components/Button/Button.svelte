<script>
	/**
	 * RealTalk Button — variants: primary (cta blue, rule 01: only one per screen), secondary
	 * (ink), tertiary (wash), icon (circular, raised). 48px tall, pill. States: rest, focus
	 * (2px blue ring, 3px out), disabled (40%). Matches canvas artboard 02.
	 *
	 * Motion (tangible, never decorative): on hover the button rises 2px on a spring and picks
	 * up the Raise shadow (icon buttons step up to Lift); on press it settles back down fast.
	 * Snappy in, slower out. Any SVG icon inside gets a one-shot "boop" on pointer enter that
	 * finishes even if the pointer leaves. `celebrate` fires a Confetti burst from the button
	 * on click — save it for real wins (payment done, first post), not routine actions.
	 * All spatial motion is opt-in behind prefers-reduced-motion: no-preference.
	 *
	 * The N4–N7 screens add: outline (Paper with a Line edge — Back, Edit numbers, answer
	 * chips), tint (a 10% Blue wash in Blue Text, meta — "I don't know, estimate it"), ghost
	 * (no fill, Ink — icon actions in a top bar), link (Ink 2 underlined meta — "Start over")
	 * and inverse (on-cta white with cta text, on a dark clip card).
	 * shape 'squircle' is for a button beside or inside a squircle field or card (shape rule);
	 * 'circle' is an icon-only button as wide as it is tall.
	 */
	import { burst } from '../Confetti/Confetti.svelte';

	let {
		variant = 'primary', // 'primary' | 'secondary' | 'tertiary' | 'outline' | 'tint' | 'ghost' | 'ghost-quiet' | 'link' | 'inverse' | 'icon'
		size = 'default', // 'large' (56, beside a 56px field) | 'default' (48) | 'compact' (44, in rows and bars) | 'small' (40, in the masthead)
		shape = 'pill', // 'pill' | 'squircle' | 'circle'
		disabled = false,
		type = 'button',
		celebrate = false,
		children,
		onclick,
		onpointerenter,
		...rest
	} = $props();

	const BOOP_MS = 600;
	let booping = $state(false);
	let boopTimer;

	function handleEnter(event) {
		onpointerenter?.(event);
		if (disabled || booping) return;
		booping = true;
		clearTimeout(boopTimer);
		boopTimer = setTimeout(() => (booping = false), BOOP_MS);
	}

	function handleClick(event) {
		if (celebrate) burst(event.currentTarget);
		onclick?.(event);
	}
</script>

<button
	class="rt-button rt-button--{variant} rt-button--{size} rt-button--{shape}"
	class:rt-button--boop={booping}
	{type}
	{disabled}
	onclick={handleClick}
	onpointerenter={handleEnter}
	{...rest}
>
	{@render children?.()}
</button>

<style>
	.rt-button {
		/* Springs generated from stiffness/damping/mass; durations are their settle times. */
		--rt-button-spring: cubic-bezier(0.22, 1, 0.36, 1);
		--rt-button-spring-time: 600ms;

		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		height: 3rem;
		padding: 0 1.5rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 500;
		letter-spacing: var(--rt-body-tracking);
		cursor: pointer;
		/* Exit (pointer leaves): slower, no overshoot. */
		transition:
			background-color 0.15s ease,
			opacity 0.15s ease,
			box-shadow 400ms ease,
			transform 400ms ease;
	}

	@supports (transition-timing-function: linear(0, 1)) {
		.rt-button {
			/* stiffness 300 · damping 16 · mass 1 */
			--rt-button-spring: linear(
				0,
				0.077,
				0.255,
				0.479,
				0.702,
				0.896,
				1.043,
				1.138,
				1.184,
				1.191,
				1.169,
				1.132,
				1.088,
				1.046,
				1.011,
				0.986,
				0.97,
				0.964,
				0.964,
				0.969,
				0.977,
				0.985,
				0.993,
				0.999,
				1.004,
				1.006,
				1.007,
				1.007,
				1.006,
				1.004,
				1.002,
				1.001,
				1,
				0.999,
				0.999,
				0.999,
				0.999,
				0.999,
				0.999,
				1,
				1
			);
			--rt-button-spring-time: 930ms;
		}
	}

	/* data-focus shows the ring without focus — for style guides only. */
	.rt-button:focus-visible,
	.rt-button[data-focus] {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-button:disabled {
		cursor: not-allowed;
		opacity: var(--rt-disabled-opacity);
	}

	/* Hover depth — color-free, so it holds under reduced motion too. */
	.rt-button:hover:not(:disabled) {
		box-shadow: var(--rt-shadow-raise);
		transition:
			background-color 0.15s ease,
			opacity 0.15s ease,
			box-shadow var(--rt-button-spring-time) var(--rt-button-spring),
			transform var(--rt-button-spring-time) var(--rt-button-spring);
	}
	.rt-button--icon:hover:not(:disabled) {
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-button:active:not(:disabled) {
		box-shadow: none;
		transition-duration: 80ms;
		transition-timing-function: ease-out;
	}
	.rt-button--icon:active:not(:disabled) {
		box-shadow: var(--rt-shadow-raise);
	}

	@media (prefers-reduced-motion: no-preference) {
		/* Rise on hover, press in on click. Translate only — scaling the whole button blurs
		   the label. */
		.rt-button:hover:not(:disabled) {
			transform: translateY(-2px);
		}
		.rt-button:active:not(:disabled) {
			transform: translateY(1px);
		}

		/* Boop: a one-shot nudge on any icon inside the button, then it settles back. */
		.rt-button--boop :global(svg) {
			animation: rt-button-boop 600ms
				linear(
					0,
					0.181,
					0.571,
					0.976,
					1.249,
					1.367,
					1.328,
					1.195,
					1.048,
					0.927,
					0.868,
					0.87,
					0.912,
					0.97,
					1.019,
					1.045,
					1.05,
					1.037,
					1.016,
					0.998,
					0.985,
					0.981,
					0.984,
					0.992,
					0.999,
					1.005,
					1.007,
					1.006,
					1.004,
					1.001,
					0.999,
					0.998,
					0.998,
					0.998,
					0.999,
					1,
					1.001,
					1.001,
					1.001,
					1,
					1
				);
		}
	}

	@keyframes rt-button-boop {
		0% {
			transform: rotate(0deg) scale(1);
		}
		35% {
			transform: rotate(-12deg) scale(1.12);
		}
		100% {
			transform: rotate(0deg) scale(1);
		}
	}

	/* Sizes — compact rows (composer) and the masthead use shorter buttons, same pill. */
	.rt-button--compact {
		height: 2.75rem;
		padding: 0 1.25rem;
	}
	.rt-button--small {
		height: 2.5rem;
		padding: 0 1.25rem;
	}
	.rt-button--large {
		height: 3.5rem;
	}

	/* Shapes — a squircle beside a squircle field; a circle for icon-only buttons. */
	.rt-button--squircle {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-button--circle {
		aspect-ratio: 1;
		padding: 0;
		border-radius: 50%;
	}

	/* Primary — the one blue action per screen (rule 01). Filled with cta so white passes. */
	.rt-button--primary {
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.rt-button--primary:hover:not(:disabled) {
		background: var(--rt-blue);
	}

	/* Secondary — ink fill. */
	.rt-button--secondary {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	/* Tertiary — wash fill, ink text. */
	.rt-button--tertiary {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	/* Outline — Paper with a 1px Line edge, Ink text. The edge stays under the hover Raise. */
	.rt-button--outline {
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
	}
	.rt-button--outline:hover:not(:disabled) {
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			var(--rt-shadow-raise);
	}

	/* Tint — a 10% Blue wash, Blue Text, meta size. A quiet blue suggestion, not the cta. */
	.rt-button--tint {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	/* Ghost — no fill, Ink. */
	.rt-button--ghost {
		background: none;
		color: var(--rt-ink);
	}
	.rt-button--ghost-quiet {
		background: none;
		color: var(--rt-ink-2);
	}
	.rt-button--ghost-quiet:hover:not(:disabled) {
		color: var(--rt-ink);
	}

	/* Link — no fill, Ink 2, underlined meta. Text doesn't lift. */
	.rt-button--link {
		padding: 0 0.5rem;
		background: none;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-decoration: underline;
	}
	.rt-button--link:hover:not(:disabled) {
		box-shadow: none;
	}

	/* Inverse — on a dark surface: on-cta fill, cta text. */
	.rt-button--inverse {
		background: var(--rt-on-cta);
		color: var(--rt-cta);
	}

	/* Icon — circular, paper, raised. No label (pass aria-label). */
	.rt-button--icon {
		width: 3rem;
		height: 3rem;
		padding: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
	}
</style>

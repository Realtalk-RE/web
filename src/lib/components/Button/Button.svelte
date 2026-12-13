<script>
	/**
	 * RealTalk Button — variants: primary (cta blue, rule 01: only one per screen), secondary
	 * (ink), tertiary (wash), icon (circular, raised). 48px tall, pill. States: rest, focus
	 * (2px blue ring, 3px out), disabled (40%). Matches canvas artboard 02.
	 *
	 * `celebrate` fires a Confetti burst from the button on click — save it for real wins
	 * (payment done, first post), not routine actions.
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
		variant = 'primary',
		size = 'default', // 'large' (56, beside a 56px field) | 'default' (48) | 'compact' (44, in rows and bars) | 'small' (36, in the masthead)
		shape = 'pill', // 'pill' | 'squircle' | 'circle'
		disabled = false,
		type = 'button',
		celebrate = false,
		href = undefined,
		children,
		onclick,
		...rest
	} = $props();

	function handleClick(event) {
		if (celebrate) burst(event.currentTarget);
		onclick?.(event);
	}
</script>

{#snippet content()}
	{@render children?.()}
{/snippet}

{#if href}
	<a
		class="rt-button rt-button--{variant} rt-button--{size} rt-button--{shape}"
		{href}
		onclick={handleClick}
		{...rest}
	>
		{@render content()}
	</a>
{:else}
	<button
		class="rt-button rt-button--{variant} rt-button--{size} rt-button--{shape}"
		{type}
		{disabled}
		onclick={handleClick}
		{...rest}
	>
		{@render content()}
	</button>
{/if}

<style>
	.rt-button {
		white-space: nowrap;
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
		text-decoration: none;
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

	@media (hover: hover) {
		.rt-button:hover:not(:disabled) {
			transition:
				background-color 0.15s ease,
				opacity 0.15s ease;
		}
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
		.rt-button:active:not(:disabled) {
			transform: translateY(1px);
		}
	}

	/* Sizes — compact rows (composer) and the masthead use shorter buttons, same pill. */
	.rt-button--compact {
		height: 2.75rem;
		padding: 0 1.25rem;
	}
	.rt-button--small {
		height: 2.25rem;
		padding: 0 1rem;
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
	@media (hover: hover) {
		.rt-button--primary:hover:not(:disabled) {
			background: color-mix(in srgb, var(--rt-cta) 86%, black);
		}
	}
	.rt-button--primary {
		overflow: hidden;
		isolation: isolate;
	}
	.rt-button--primary::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(
			115deg,
			transparent 0 38%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 38% 47%,
			transparent 47% 50%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 50% 55%,
			transparent 55%
		);
		translate: -110% 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-button--primary:hover:not(:disabled)::before,
		.rt-button--primary:focus-visible:not(:disabled)::before {
			animation: rt-button-glint 650ms ease-in-out 40ms both;
		}
	}
	@keyframes rt-button-glint {
		from {
			translate: -110% 0;
		}
		to {
			translate: 110% 0;
		}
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
	@media (hover: hover) {
		.rt-button--outline:hover:not(:disabled) {
			box-shadow:
				inset 0 0 0 1px var(--rt-line),
				var(--rt-shadow-raise);
		}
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
	@media (hover: hover) {
		.rt-button--ghost:hover:not(:disabled) {
			background: var(--rt-wash);
		}
	}
	.rt-button--ghost-quiet {
		background: none;
		color: var(--rt-ink-2);
	}
	@media (hover: hover) {
		.rt-button--ghost-quiet:hover:not(:disabled) {
			color: var(--rt-ink);
		}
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
	@media (hover: hover) {
		.rt-button--link:hover:not(:disabled) {
			box-shadow: none;
		}
	}

	/* Inverse — on a dark surface: on-cta fill, cta text. */
	.rt-button--inverse {
		background: var(--rt-on-cta);
		color: var(--rt-cta);
	}

	.rt-button--destructive {
		background: var(--rt-error);
		color: var(--rt-paper);
	}
	@media (hover: hover) {
		.rt-button--destructive:hover:not(:disabled) {
			background: color-mix(in srgb, var(--rt-error) 88%, var(--rt-ink));
		}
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

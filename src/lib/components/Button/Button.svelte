<script>
	let {
		variant = 'primary',
		size = 'default',
		shape = 'pill',
		disabled = false,
		type = 'button',
		href = undefined,
		children,
		onclick,
		...rest
	} = $props();
</script>

{#snippet content()}
	{@render children?.()}
{/snippet}

{#if href}
	<a
		class="rt-button rt-button--{variant} rt-button--{size} rt-button--{shape}"
		{href}
		{onclick}
		{...rest}
	>
		{@render content()}
	</a>
{:else}
	<button
		class="rt-button rt-button--{variant} rt-button--{size} rt-button--{shape}"
		{type}
		{disabled}
		{onclick}
		{...rest}
	>
		{@render content()}
	</button>
{/if}

<style>
	.rt-button {
		white-space: nowrap;
		--rt-button-spring: cubic-bezier(0.22, 1, 0.36, 1);
		--rt-button-spring-time: 600ms;

		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		height: 2.75rem;
		padding: 0 var(--rt-space-5);
		border: 0;
		text-decoration: none;
		border-radius: var(--rt-radius-pill);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
		cursor: pointer;
		transition:
			background-color var(--rt-motion-press) ease,
			opacity 0.15s ease,
			box-shadow 400ms ease,
			transform 400ms ease;
	}

	@supports (transition-timing-function: linear(0, 1)) {
		.rt-button {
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
				background-color var(--rt-motion-press) ease,
				opacity 0.15s ease;
		}
	}
	.rt-button:active:not(:disabled) {
		box-shadow: none;
		transition-duration: var(--rt-motion-press);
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

	.rt-button--compact {
		height: 2.5rem;
		padding: 0 1rem;
	}
	.rt-button--small {
		height: 2rem;
		padding: 0 0.75rem;
	}
	.rt-button--large {
		height: 3rem;
		padding: 0 1.5rem;
	}
	.rt-button--glyph {
		height: 1rem;
		padding: 0;
	}
	.rt-button--compact::after,
	.rt-button--small::after,
	.rt-button--glyph::after {
		content: '';
		position: absolute;
		inset: -0.125rem 0;
	}
	.rt-button--small::after {
		inset: -0.375rem 0;
	}
	.rt-button--glyph::after {
		inset: -0.75rem;
	}

	.rt-button--squircle {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-button--circle {
		aspect-ratio: 1;
		padding: 0;
		border-radius: 50%;
	}

	.rt-button--primary {
		background-color: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.rt-button--primary:not(.rt-button--circle, .rt-button--glyph) {
		background-image: linear-gradient(
			115deg,
			transparent 0 38%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 38% 47%,
			transparent 47% 50%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 50% 55%,
			transparent 55%
		);
		background-repeat: no-repeat;
		background-size: 220% 100%;
		background-position: 130% 0;
	}
	@media (hover: hover) {
		.rt-button--primary:hover:not(:disabled) {
			background-color: var(--rt-blue);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-button--primary:hover:not(:disabled, .rt-button--circle, .rt-button--glyph),
		.rt-button--primary:focus-visible:not(:disabled, .rt-button--circle, .rt-button--glyph) {
			animation: rt-button-glint var(--rt-motion-slow) ease-in-out var(--rt-motion-press) both;
		}
	}
	@keyframes rt-button-glint {
		from {
			background-position: 130% 0;
		}
		to {
			background-position: -45% 0;
		}
	}

	.rt-button--secondary {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-button--tertiary {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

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

	.rt-button--tint {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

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

	.rt-button--icon {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
	}
</style>

<script>
	let { kind = 'tile', tone = 'blue', size = 48, label = 'realtalk', tiled = false, animated = false } = $props();

	const radius = $derived(Math.round(size >= 96 ? size * 0.25 : size * 0.3));
	const markSize = $derived(size === 48 ? 24 : Math.round(size >= 96 ? size * 0.55 : size * 0.6));
	const theme = $derived(tone === 'zinc' ? 'dark' : 'light');
</script>

{#snippet mark(edge)}
	<svg
		class="rt-logo__mark"
		width={edge}
		height={edge}
		viewBox="64 0 503 636"
		fill="none"
		stroke="currentColor"
		aria-hidden="true"
	>
		<path
			d="M530 458.092V180.453C530 178.661 529.104 176.988 527.613 175.993L318.573 36.6335C316.773 35.4332 314.427 35.4332 312.627 36.6335L103.587 175.993C102.096 176.988 101.2 178.661 101.2 180.453V458.091C101.2 461.052 103.6 463.452 106.56 463.452H195.24C198.2 463.452 200.6 465.851 200.6 468.811V583.97C200.6 588.043 204.963 590.628 208.535 588.671L435.897 464.111C436.686 463.678 437.572 463.452 438.472 463.452H524.64C527.6 463.452 530 461.052 530 458.092Z"
			stroke-width="71.4667"
		/>
		<path
			class="rt-logo__line rt-logo__line--one"
			d="M208.4 249.051H422.8"
			stroke-width="44.6667"
			stroke-linecap="round"
		/>
		<path
			class="rt-logo__line rt-logo__line--two"
			d="M208.4 338.385H315.6"
			stroke-width="44.6667"
			stroke-linecap="round"
		/>
	</svg>
{/snippet}

{#if kind === 'mark'}
	<span class="rt-logo rt-logo--mark" class:rt-logo--animated={animated} role="img" aria-label={label}>
		{@render mark(size)}
	</span>
{:else if kind === 'tile'}
	<span
		class="rt-logo rt-logo--tile rt-logo--{tone}"
		class:rt-logo--animated={animated}
		data-theme={theme}
		role="img"
		aria-label={label}
		style:width="{size}px"
		style:height="{size}px"
		style:border-radius="{radius}px"
	>
		{@render mark(markSize)}
	</span>
{:else if tiled}
	<span
		class="rt-logo rt-logo--lockup rt-logo--tiled rt-logo--{tone}"
		class:rt-logo--animated={animated}
		style:font-size="{size}px"
	>
		<span
			class="rt-logo rt-logo--tile rt-logo--blue"
			style:width="{size * 1.6}px"
			style:height="{size * 1.6}px"
			style:border-radius="{Math.round(size * 0.4)}px"
		>
			{@render mark(Math.round(size * 1.1))}
		</span>
		<span class="rt-logo__word">{label}</span>
	</span>
{:else}
	<span
		class="rt-logo rt-logo--lockup rt-logo--{tone}"
		class:rt-logo--animated={animated}
		style:font-size="{size}px"
	>
		<span class="rt-logo__set">{@render mark(size)}</span><span class="rt-logo__word"
			>{label}</span
		>
	</span>
{/if}

<style>
	.rt-logo {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: none;
		color: inherit;
	}

	.rt-logo__mark {
		display: block;
		flex: none;
	}

	@keyframes rt-logo-post {
		0% {
			scale: 1;
		}
		22% {
			scale: 0.86;
		}
		60% {
			scale: 1.08;
		}
		80% {
			scale: 0.98;
		}
		100% {
			scale: 1;
		}
	}

	@keyframes rt-logo-type {
		0% {
			scale: 0.3 0.6;
			opacity: 0;
		}
		55% {
			scale: 1.1 1.15;
			opacity: 1;
		}
		80% {
			scale: 0.97 0.97;
		}
		100% {
			scale: 1 1;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-logo--animated:hover .rt-logo__mark {
			transform-origin: 27% 92%;
			animation: rt-logo-post 480ms ease-out;
		}

		.rt-logo--animated:hover .rt-logo__line--one {
			transform-box: fill-box;
			transform-origin: left center;
			animation: rt-logo-type 340ms ease-out 380ms backwards;
		}

		.rt-logo--animated:hover .rt-logo__line--two {
			transform-box: fill-box;
			transform-origin: left center;
			animation: rt-logo-type 340ms ease-out 700ms backwards;
		}
	}

	.rt-logo--tile {
		corner-shape: var(--rt-corner-shape);
	}

	.rt-logo--lockup:not(.rt-logo--tiled) {
		display: inline-flex;
		align-items: center;
		white-space: nowrap;
		line-height: 1;
	}

	.rt-logo__set {
		display: inline-flex;
		align-items: center;
		margin: 0 0.2em 0 0;
	}

	.rt-logo--lockup .rt-logo__word {
		position: relative;
		top: -0.09em;
	}

	.rt-logo--tiled {
		gap: 0.6em;
	}

	.rt-logo--tiled .rt-logo__word {
		font-weight: 600;
	}

	.rt-logo__word {
		font-family: var(--rt-font-family);
		font-size: 1em;
		line-height: 1;
		font-weight: 500;
		letter-spacing: -0.045em;
		color: var(--rt-ink);
	}

	.rt-logo--tile.rt-logo--blue {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}
	.rt-logo--tile.rt-logo--paper {
		background: var(--rt-paper);
		color: var(--rt-blue);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-ink) 8%, transparent);
	}
	.rt-logo--tile.rt-logo--zinc {
		background: var(--rt-screen);
		color: var(--rt-on-cta);
	}
	.rt-logo--tile.rt-logo--ink {
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-ink) 8%, transparent);
	}

	.rt-logo--lockup.rt-logo--blue,
	.rt-logo--lockup.rt-logo--paper {
		color: var(--rt-blue);
	}
	.rt-logo--lockup.rt-logo--blue .rt-logo__word,
	.rt-logo--lockup.rt-logo--blue .rt-logo__set {
		color: var(--rt-on-cta);
	}
	.rt-logo--lockup.rt-logo--zinc,
	.rt-logo--lockup.rt-logo--ink {
		color: var(--rt-ink);
	}
</style>

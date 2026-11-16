<script>
	/**
	 * RealTalk Logo — canvas artboard 00 "Logo and brand". Every variant is its own pasted SVG;
	 * the component only flips between them. No stroke math: each SVG carries its final weight.
	 *
	 * The mark is drawn on a 24px pixel grid — whole-pixel corners, a 2px stroke — so at 24px
	 * (and 48, 72…) every edge lands on a pixel and nothing is anti-aliased into grain. At 20px
	 * and under it flips to the small mark: the same house on a 16px grid, no inner lines.
	 *
	 *  - kind="mark":   the speech-bubble house in currentColor. `size` = its edge in px.
	 *  - kind="tile":   the mark on a squircle — app icon, profile picture. `size` = tile edge.
	 *  - kind="lockup": mark + "realtalk", always lowercase. `size` = the word's font size; the
	 *                   mark is drawn at the same size and sits on the word's baseline (body on
	 *                   the baseline, the bubble's tail dropping like a descender, roof at cap
	 *                   height). At 24px the mark is exactly its 24px grid.
	 * tone (tile and lockup): 'blue' (white on Blue — primary), 'paper' (Blue on paper),
	 * 'zinc' (white on zinc 800), 'ink' (ink on paper).
	 * tiled (lockup): the mark on a Blue tile 1.6× the text size, 600 weight — the small header
	 * lockup from artboard 01.
	 */
	let { kind = 'tile', tone = 'blue', size = 48, label = 'realtalk', tiled = false } = $props();

	const radius = $derived(Math.round(size >= 96 ? size * 0.25 : size * 0.3));
	// Tile marks snap to the 24px grid where they can (a 48px tile holds a 24px mark).
	const markSize = $derived(size === 48 ? 24 : Math.round(size >= 96 ? size * 0.55 : size * 0.6));
	const theme = $derived(tone === 'zinc' ? 'dark' : 'light');

	/**
	 * Pixel-snap the mark. A grid-drawn mark is only crisp if its box starts on a device pixel,
	 * and layout (centering, a baseline) often leaves it on a fraction — which anti-aliases
	 * every edge into grain. This nudges it (translate only, layout untouched) onto the grid.
	 */
	function snap(node) {
		let frame = 0;
		const run = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				node.style.translate = '';
				const dpr = window.devicePixelRatio || 1;
				const r = node.getBoundingClientRect();
				const dx = Math.round(r.x * dpr) / dpr - r.x;
				const dy = Math.round(r.y * dpr) / dpr - r.y;
				if (dx || dy) node.style.translate = `${dx}px ${dy}px`;
			});
		};
		run();
		document.fonts?.ready.then(run);
		window.addEventListener('resize', run);
		return {
			destroy() {
				cancelAnimationFrame(frame);
				window.removeEventListener('resize', run);
			}
		};
	}
</script>

<!-- The mark · 24px grid · 2px stroke. Body 5–19 × 3–18, tail to 21, lines at 10 and 14. -->
{#snippet mark24(edge)}
	<svg
		class="rt-logo__mark"
		use:snap
		width={edge}
		height={edge}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M5 7 12 3l7 4v11h-5l-5 3v-3H5z" />
		<path d="M8 10h8M8 14h4" />
	</svg>
{/snippet}

<!-- The small mark · 16px grid · 1.5px stroke · no inner lines (favicon, bylines, badges). -->
{#snippet mark16(edge)}
	<svg
		class="rt-logo__mark"
		use:snap
		width={edge}
		height={edge}
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M3.25 4.75 8 2l4.75 2.75v7.5h-3.5L6 14.25v-2H3.25z" />
	</svg>
{/snippet}

{#snippet mark(edge)}
	{#if edge <= 20}{@render mark16(edge)}{:else}{@render mark24(edge)}{/if}
{/snippet}

{#if kind === 'mark'}
	<span class="rt-logo rt-logo--mark" role="img" aria-label={label}>
		{@render mark(size)}
	</span>
{:else if kind === 'tile'}
	<span
		class="rt-logo rt-logo--tile rt-logo--{tone}"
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
	<!-- Baseline lockup: the mark is 1em, lowered 5/24em so its body's bottom edge (grid y 19)
	     sits on the word's baseline; −4/24em on the left pulls the house flush with the edge. -->
	<span
		class="rt-logo rt-logo--lockup rt-logo--{tone}"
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

	.rt-logo--tile {
		corner-shape: var(--rt-corner-shape);
	}

	/* Baseline lockup — inline text, not flex, so the mark can sit on the word's baseline. */
	.rt-logo--lockup:not(.rt-logo--tiled) {
		display: inline-block;
		white-space: nowrap;
		line-height: 1;
	}

	.rt-logo__set {
		display: inline-block;
		vertical-align: -0.2083em;
		margin: 0 0.0833em 0 -0.1667em;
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

	/* Tones. Tiles carry their own ground; lockups only color the mark and word. */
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

<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		title = '',
		image = '',
		playing = false,
		loading = false,
		live = false,
		time = 0,
		duration = 0,
		hasNext = false,
		ontoggle,
		onnext,
		onopen,
		previewOpen = false,
		slim = false,
		onseek,
		ondismiss
	} = $props();

	const SEEK_STEPS = 1000;
	const SKIP_BACK_SECONDS = 10;
	const TICKER_SECONDS_PER_CHARACTER = 0.45;
	const TICKER_MIN_SECONDS = 14;

	const active = $derived(playing || loading);
	const fraction = $derived(duration > 0 ? Math.min(time / duration, 1) : 0);
	const remaining = $derived(Math.max(duration - time, 0));
	const showSeek = $derived(!live && duration > 0);
	const tickerSeconds = $derived(Math.max(title.length * TICKER_SECONDS_PER_CHARACTER, TICKER_MIN_SECONDS));

	function clock(seconds) {
		const whole = Math.floor(seconds);
		return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
	}

	function seek(event) {
		onseek?.((Number(event.currentTarget.value) / SEEK_STEPS) * duration);
	}

	function skipBack() {
		onseek?.(Math.max(time - SKIP_BACK_SECONDS, 0));
	}
</script>

{#snippet glyph(size)}
	<span class="rt-audio-pill__glyph" style:--glyph="{size}px">
		<span class="rt-audio-pill__icon" class:rt-audio-pill__icon--on={!active}>
			<Icon name="play" weight="fill" {size} />
		</span>
		<span class="rt-audio-pill__icon" class:rt-audio-pill__icon--on={active}>
			<Icon name="pause" weight="fill" {size} />
		</span>
	</span>
{/snippet}

{#snippet thumb()}
	<img
		class="rt-audio-pill__show"
		src="/brand/david-greene-show.jpg"
		alt="The David Greene Show"
		width="36"
		height="36"
	/>
{/snippet}

{#snippet text()}
	<span class="rt-audio-pill__text">
		<span class="rt-audio-pill__title">
			{#if live}<span class="rt-audio-pill__dot"></span>{/if}{title}
		</span>
	</span>
{/snippet}

{#snippet ticker()}
	<span class="rt-audio-pill__text rt-audio-pill__ticker">
		<span class="rt-audio-pill__ticker-track" style:--ticker-seconds="{tickerSeconds}s">
			{#each [0, 1] as copy (copy)}
				<span class="rt-audio-pill__ticker-item" aria-hidden={copy === 1 ? 'true' : undefined}>
					{#if live}<span class="rt-audio-pill__dot"></span>{/if}{title}
				</span>
			{/each}
		</span>
	</span>
{/snippet}

{#snippet seekbar()}
	<div class="rt-audio-pill__progress" style:--progress={fraction}>
		<span class="rt-audio-pill__track"><span class="rt-audio-pill__fill"></span></span>
		<input
			type="range"
			class="rt-audio-pill__seek"
			aria-label="Seek"
			aria-valuetext="{clock(time)} of {clock(duration)}"
			min="0"
			max={SEEK_STEPS}
			step="1"
			value={Math.round(fraction * SEEK_STEPS)}
			oninput={seek}
		/>
	</div>
{/snippet}

{#if previewOpen}
	<div class="rt-audio-pill rt-audio-pill--open" class:rt-audio-pill--playing={playing}>
		<div class="rt-audio-pill__video"></div>
		<div class="rt-audio-pill__head">
			{@render text()}
			<button type="button" class="rt-audio-pill__round" aria-label="Hide video" onclick={() => onopen?.()}>
				<Icon name="chevron-down" size={20} />
			</button>
		</div>
		{#if showSeek}
			<div class="rt-audio-pill__scrub">
				{@render seekbar()}
				<span class="rt-audio-pill__clocks">
					<span>{clock(time)}</span>
					<span>-{clock(remaining)}</span>
				</span>
			</div>
		{/if}
		<div class="rt-audio-pill__controls">
			{#if !live}
				<button
					type="button"
					class="rt-audio-pill__round rt-audio-pill__round--large"
					aria-label="Back {SKIP_BACK_SECONDS} seconds"
					onclick={skipBack}
				>
					<Icon name="back-10" size={24} />
				</button>
			{/if}
			<button
				type="button"
				class="rt-audio-pill__main-play"
				aria-label={active ? 'Pause' : 'Play'}
				aria-pressed={active}
				onclick={() => ontoggle?.()}
			>
				{@render glyph(24)}
			</button>
			{#if hasNext}
				<button
					type="button"
					class="rt-audio-pill__round rt-audio-pill__round--large"
					aria-label="Next video"
					onclick={() => onnext?.()}
				>
					<span class="rt-audio-pill__next-icon">
						<Icon name="play" weight="fill" size={22} />
						<span class="rt-audio-pill__next-bar"></span>
					</span>
				</button>
			{/if}
		</div>
	</div>
{:else}
	<div
		class="rt-audio-pill rt-audio-pill--bar"
		data-theme="light"
		class:rt-audio-pill--slim={slim}
		class:rt-audio-pill--playing={playing}
		class:rt-audio-pill--loading={loading}
	>
		{#if image}<img class="rt-audio-pill__wash" src={image} alt="" />{/if}
		<button
			type="button"
			class="rt-audio-pill__open"
			aria-label="Show video: {title}"
			aria-expanded={false}
			onclick={() => (onopen ?? ontoggle)?.()}
		>
			{@render thumb()}
			{@render ticker()}
		</button>
		<button
			type="button"
			class="rt-audio-pill__round"
			aria-label={active ? `Pause: ${title}` : `Play: ${title}`}
			aria-pressed={active}
			onclick={() => ontoggle?.()}
		>
			{@render glyph(18)}
		</button>
		{#if hasNext}
			<button type="button" class="rt-audio-pill__round" aria-label="Next video" onclick={() => onnext?.()}>
				<span class="rt-audio-pill__next-icon">
					<Icon name="play" weight="fill" size={15} />
					<span class="rt-audio-pill__next-bar"></span>
				</span>
			</button>
		{/if}
		{#if ondismiss}
			<button type="button" class="rt-audio-pill__round rt-audio-pill__close" aria-label="Close player" onclick={() => ondismiss()}>
				<Icon name="x" size={10} stroke={2.5} />
			</button>
		{/if}
		{#if showSeek}
			<div class="rt-audio-pill__line" style:--progress={fraction}>
				<span class="rt-audio-pill__fill"></span>
			</div>
		{/if}
	</div>
{/if}

<style>
	.rt-audio-pill {
		position: relative;
		overflow: hidden;
		isolation: isolate;
		box-sizing: border-box;
		width: 100%;
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-family: var(--rt-font-family);
	}

	.rt-audio-pill--bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		height: 100%;
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-audio-pill--slim {
		height: 2.25rem;
		padding-block: 0;
	}
	.rt-audio-pill--slim .rt-audio-pill__show {
		width: 1.5rem;
		height: 1.5rem;
	}

	.rt-audio-pill__open {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-audio-pill__open:focus-visible,
	.rt-audio-pill__round:focus-visible,
	.rt-audio-pill__main-play:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-audio-pill__show {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: calc(var(--rt-radius-squircle-24) / 4);
		object-fit: cover;
	}

	.rt-audio-pill__wash {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: blur(22px) saturate(1.6) brightness(0.4);
		scale: 1.5;
		pointer-events: none;
	}

	.rt-audio-pill__text {
		flex: 1;
		min-width: 0;
		display: grid;
	}
	.rt-audio-pill__title {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: 1.125rem;
		font-weight: 600;
	}
	.rt-audio-pill__ticker {
		overflow: hidden;
		mask-image: linear-gradient(90deg, transparent, #000 0.75rem, #000 calc(100% - 1.5rem), transparent);
	}
	.rt-audio-pill__ticker-track {
		display: flex;
		width: max-content;
	}
	.rt-audio-pill__ticker-item {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding-right: var(--rt-space-7);
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: 1.125rem;
		font-weight: 600;
	}
	.rt-audio-pill__dot {
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-error);
	}

	.rt-audio-pill__round {
		flex: none;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		cursor: pointer;
		transition:
			background-color var(--rt-motion) var(--rt-motion-ease),
			scale var(--rt-motion-press) var(--rt-motion-ease);
	}
	@media (hover: hover) {
		.rt-audio-pill__round:hover {
			background: color-mix(in srgb, var(--rt-paper) 16%, var(--rt-ink));
		}
	}
	.rt-audio-pill__round:active {
		scale: 0.88;
	}
	.rt-audio-pill__round--large {
		width: 3rem;
		height: 3rem;
	}
	.rt-audio-pill__close {
		width: 1.25rem;
		height: 1.25rem;
		margin-left: var(--rt-space-1);
		box-shadow: inset 0 0 0 1.5px currentColor;
		color: color-mix(in srgb, var(--rt-paper) 78%, var(--rt-ink));
		opacity: 0;
	}
	.rt-audio-pill--bar:hover .rt-audio-pill__close,
	.rt-audio-pill__close:focus-visible {
		opacity: 1;
	}

	@media (hover: none) {
		.rt-audio-pill__close {
			opacity: 1;
		}
	}

	.rt-audio-pill__next-icon {
		position: relative;
		display: grid;
		place-items: center;
		padding-right: 0.25rem;
	}
	.rt-audio-pill__next-bar {
		position: absolute;
		top: 12%;
		bottom: 12%;
		right: 0;
		width: 0.125rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
	}

	.rt-audio-pill__glyph {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--glyph);
		height: var(--glyph);
	}
	.rt-audio-pill__icon {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		opacity: 0;
		transform: scale(0.4) rotate(-40deg);
		transition:
			opacity var(--rt-motion) var(--rt-motion-ease),
			transform 360ms var(--rt-motion-ease);
	}
	.rt-audio-pill__icon--on {
		opacity: 1;
		transform: none;
	}

	.rt-audio-pill__line {
		position: absolute;
		left: var(--rt-space-3);
		right: var(--rt-space-3);
		bottom: 0;
		height: 0.1875rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-paper) 22%, var(--rt-ink));
		overflow: hidden;
	}

	.rt-audio-pill__fill {
		position: absolute;
		inset: 0;
		background: var(--rt-paper);
		transform: scaleX(var(--progress));
		transform-origin: left center;
		transition: transform var(--rt-motion) linear;
	}

	.rt-audio-pill--open {
		display: grid;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow:
			var(--rt-shadow-lift),
			0 0 0 0.5px var(--rt-line);
	}
	.rt-audio-pill__video {
		aspect-ratio: 16 / 9;
		border-start-start-radius: var(--rt-radius-squircle-24);
		border-start-end-radius: var(--rt-radius-squircle-24);
		background: #000;
	}
	.rt-audio-pill__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-3) 0 var(--rt-space-4);
	}
	.rt-audio-pill__head .rt-audio-pill__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}

	.rt-audio-pill__scrub {
		display: grid;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3) var(--rt-space-4) 0;
	}
	.rt-audio-pill__progress {
		position: relative;
		height: 1rem;
	}
	.rt-audio-pill__track {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 0.25rem;
		translate: 0 -50%;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-paper) 22%, var(--rt-ink));
		overflow: hidden;
	}
	.rt-audio-pill__seek {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.rt-audio-pill__clocks {
		display: flex;
		justify-content: space-between;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, var(--rt-paper) 70%, var(--rt-ink));
	}

	.rt-audio-pill__controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-6);
		padding: var(--rt-space-3) var(--rt-space-4) var(--rt-space-4);
	}
	.rt-audio-pill__main-play {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		cursor: pointer;
		transition: scale var(--rt-motion-press) var(--rt-motion-ease);
	}
	.rt-audio-pill__main-play:active {
		scale: 0.92;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-audio-pill {
			animation: rt-audio-pill-pop var(--rt-motion) var(--rt-motion-ease) backwards;
		}
		.rt-audio-pill__ticker-track {
			animation: rt-audio-pill-ticker var(--ticker-seconds) linear infinite;
		}
		.rt-audio-pill--bar:hover .rt-audio-pill__ticker-track {
			animation-play-state: paused;
		}
		.rt-audio-pill__dot {
			animation: rt-audio-pill-blink var(--rt-motion-slow) ease-in-out infinite;
		}
		.rt-audio-pill--loading .rt-audio-pill__fill {
			animation: rt-audio-pill-loading var(--rt-motion-slow) ease-in-out infinite;
		}
	}

	@keyframes rt-audio-pill-pop {
		from {
			opacity: 0;
			scale: 0.96;
		}
	}
	@keyframes rt-audio-pill-loading {
		50% {
			opacity: 0.5;
		}
	}
	@keyframes rt-audio-pill-ticker {
		to {
			transform: translateX(-50%);
		}
	}
	@keyframes rt-audio-pill-blink {
		50% {
			opacity: 0.3;
		}
	}
</style>

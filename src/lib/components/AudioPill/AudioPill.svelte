<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		title = '',
		description = '',
		playing = false,
		loading = false,
		live = false,
		time = 0,
		duration = 0,
		variant = 'full',
		hasNext = false,
		ontoggle,
		onnext,
		onopen,
		previewOpen = false,
		onseek,
		ondismiss
	} = $props();

	const BAR_RESTING_SCALES = [0.32, 0.62, 1, 0.52, 0.28];
	const BAR_CYCLE_SECONDS = [0.9, 1.15, 0.8, 1.05, 1.25];
	const BAR_DELAY_SECONDS = [0, -0.35, -0.6, -0.2, -0.75];
	const SEEK_STEPS = 1000;
	const LIT_WORD_OPACITY = 1;
	const DIM_WORD_OPACITY = 0.42;

	let open = $state(false);
	$effect(() => {
		if (!open) return;
		const close = (event) => {
			if (event.target instanceof Element && event.target.closest('.rt-audio-pill__sheet')) return;
			open = false;
		};
		window.addEventListener('scroll', close, { passive: true, capture: true });
		return () => window.removeEventListener('scroll', close, { capture: true });
	});

	const marqueeSeconds = $derived(Math.max(12, (title.length + description.length) * 0.22));
	const compact = $derived(variant === 'compact');
	const active = $derived(playing || loading);
	const fraction = $derived(duration > 0 ? Math.min(time / duration, 1) : 0);
	const remaining = $derived(Math.max(duration - time, 0));
	const words = $derived(description.split(/\s+/).filter(Boolean));
	const litWords = $derived(live ? words.length : Math.round(fraction * words.length));
	const showSeek = $derived(!live && duration > 0);

	function clock(seconds) {
		const whole = Math.floor(seconds);
		return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
	}

	function seek(event) {
		onseek?.((Number(event.currentTarget.value) / SEEK_STEPS) * duration);
	}
</script>

{#snippet wave()}
	<span class="rt-audio-pill__wave" aria-hidden="true">
		{#each BAR_RESTING_SCALES as scale, i (i)}
			<span
				class="rt-audio-pill__bar"
				style:--rest={scale}
				style:--cycle="{BAR_CYCLE_SECONDS[i]}s"
				style:--offset="{BAR_DELAY_SECONDS[i]}s"
			></span>
		{/each}
	</span>
{/snippet}

{#snippet glyph()}
	<span class="rt-audio-pill__glyph">
		<span class="rt-audio-pill__icon rt-audio-pill__icon--play" class:rt-audio-pill__icon--on={!active}>
			<Icon name="play" weight="fill" size={14} />
		</span>
		<span class="rt-audio-pill__icon rt-audio-pill__icon--pause" class:rt-audio-pill__icon--on={active}>
			<Icon name="pause" weight="fill" size={14} />
		</span>
	</span>
{/snippet}

{#snippet progress()}
	{#if showSeek}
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
	{/if}
{/snippet}

{#snippet liveDot()}
	<span class="rt-audio-pill__live"><span class="rt-audio-pill__dot"></span>Live</span>
{/snippet}

{#if compact}
	<div
		class="rt-audio-pill rt-audio-pill--compact"
		class:rt-audio-pill--playing={playing}
		class:rt-audio-pill--loading={loading}
		style:--marquee="{marqueeSeconds}s"
	>
		<button
			type="button"
			class="rt-audio-pill__compact-main"
			aria-label="{previewOpen ? 'Hide' : 'Show'} video: {title}"
			aria-expanded={previewOpen}
			onclick={() => (onopen ?? ontoggle)?.()}
		>
			<span class="rt-audio-pill__wave-wrap">
				{@render wave()}
			</span>
			{#if live}{@render liveDot()}{/if}
			<span class="rt-audio-pill__marquee">
				<span class="rt-audio-pill__marquee-track">
					{#each [0, 1] as copy (copy)}
						<span class="rt-audio-pill__marquee-line" aria-hidden={copy === 1}>
							<span class="rt-audio-pill__marquee-title">{title}</span>
							{#if description}<span class="rt-audio-pill__marquee-text">{description}</span>{/if}
						</span>
					{/each}
				</span>
			</span>
		</button>
		<button
			type="button"
			class="rt-audio-pill__action"
			aria-label={active ? `Pause: ${title}` : `Play: ${title}`}
			aria-pressed={active}
			onclick={() => ontoggle?.()}
		>
			{@render glyph()}
			<span class="rt-audio-pill__label">{active ? 'Pause' : 'Play'}</span>
		</button>
		{#if hasNext}
			<button type="button" class="rt-audio-pill__skip" aria-label="Next video" onclick={() => onnext?.()}>
				<Icon name="play" weight="fill" size={14} />
				<span class="rt-audio-pill__next-bar"></span>
			</button>
		{/if}
		{#if ondismiss}
			<button type="button" class="rt-audio-pill__close" aria-label="Close player" onclick={() => ondismiss()}>
				<Icon name="x" size={16} />
			</button>
		{/if}
		{@render progress()}
	</div>
{:else}
	<div class="rt-audio-pill-wrap">
		<div class="rt-audio-pill" class:rt-audio-pill--playing={playing} class:rt-audio-pill--loading={loading}>
				<button
				type="button"
				class="rt-audio-pill__play"
				aria-label={active ? 'Pause' : 'Play'}
				aria-pressed={active}
				onclick={() => ontoggle?.()}
			>
				{@render glyph()}
			</button>
			<button
				type="button"
				class="rt-audio-pill__main"
				aria-expanded={onopen ? previewOpen : open}
				aria-label="{(onopen ? previewOpen : open) ? 'Hide' : 'Show'} {onopen ? 'video' : 'details'}: {title}"
				onclick={() => (onopen ? onopen() : (open = !open))}
			>
				<span class="rt-audio-pill__wave-wrap">
					{@render wave()}
					</span>
				<span class="rt-audio-pill__title">{title}</span>
				{#if live}
					{@render liveDot()}
				{:else if duration > 0}
					<span class="rt-audio-pill__time">-{clock(remaining)}</span>
				{/if}
			</button>
			{#if hasNext}
				<button type="button" class="rt-audio-pill__next" aria-label="Next video" onclick={() => onnext?.()}>
					<Icon name="play" weight="fill" size={14} />
					<span class="rt-audio-pill__next-bar"></span>
				</button>
			{/if}
			{@render progress()}
		</div>
		{#if open}
			<section class="rt-audio-pill__sheet" aria-label="About this video">
				<span class="rt-audio-pill__glow-clip" aria-hidden="true"><span class="rt-audio-pill__glow"></span></span>
				<h2 class="rt-audio-pill__sheet-title">{title}</h2>
				<p class="rt-audio-pill__description">
					{#if words.length}
						{#each words as word, i (i)}
							<span
								class="rt-audio-pill__word"
								style:opacity={i < litWords ? LIT_WORD_OPACITY : DIM_WORD_OPACITY}>{word}</span
							>{' '}
						{/each}
					{:else}
						Listening to the latest from RealTalk.
					{/if}
				</p>
			</section>
		{/if}
	</div>
{/if}

<style>
	.rt-audio-pill-wrap {
		position: relative;
		width: 100%;
		font-family: var(--rt-font-family);
	}

	.rt-audio-pill {
		position: relative;
		overflow: hidden;
		isolation: isolate;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		width: 100%;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-family: var(--rt-font-family);
		transition: scale var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-audio-pill__play {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		margin: 0.375rem 0 0.5rem 0.5rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		cursor: pointer;
		transition: scale var(--rt-motion-press) var(--rt-motion-ease);
	}
	.rt-audio-pill__play:active {
		scale: 0.9;
	}

	.rt-audio-pill__main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2.5rem;
		padding: 0 0.75rem 0.125rem 0.75rem;
		box-sizing: border-box;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-audio-pill__main:focus-visible,
	.rt-audio-pill__play:focus-visible,
	.rt-audio-pill__next:focus-visible,
	.rt-audio-pill__compact-main:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-audio-pill__next {
		flex: none;
		position: relative;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		margin: 0 0.375rem 0.125rem 0;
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
	.rt-audio-pill__next > :global(svg) {
		margin-right: 0.125rem;
	}
	.rt-audio-pill__next-bar {
		position: absolute;
		top: 0.6875rem;
		bottom: 0.6875rem;
		right: 0.6875rem;
		width: 0.125rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
	}
	.rt-audio-pill__next:hover {
		background: color-mix(in srgb, var(--rt-paper) 16%, var(--rt-ink));
	}
	.rt-audio-pill__next:active {
		scale: 0.88;
	}

	.rt-audio-pill__wave {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.1875rem;
		width: 1.5rem;
		height: 1.5rem;
	}
	.rt-audio-pill__bar {
		width: 0.1875rem;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
		transform: scaleY(var(--rest));
		transition: transform 420ms var(--rt-motion-ease);
	}

	.rt-audio-pill__title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 500;
	}
	.rt-audio-pill__time {
		flex: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, var(--rt-paper) 70%, var(--rt-ink));
	}

	.rt-audio-pill__live {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.02em;
	}
	.rt-audio-pill__dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-error);
	}

	.rt-audio-pill__progress {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 0.75rem;
	}
	.rt-audio-pill__track {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 0.25rem;
		background: color-mix(in srgb, var(--rt-paper) 22%, var(--rt-ink));
		overflow: hidden;
		transition: height var(--rt-motion) var(--rt-motion-ease);
	}
	.rt-audio-pill__fill {
		position: absolute;
		inset: 0;
		background: var(--rt-blue);
		transform: scaleX(var(--progress));
		transform-origin: left center;
		transition: transform 250ms linear;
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
	.rt-audio-pill__progress:hover .rt-audio-pill__track,
	.rt-audio-pill__progress:focus-within .rt-audio-pill__track {
		height: 0.5rem;
	}

	.rt-audio-pill--compact {
		display: flex;
		align-items: center;
		width: min(100%, 26rem);
		height: 3rem;
		padding-bottom: var(--rt-space-2);
	}
	.rt-audio-pill--compact .rt-audio-pill__progress {
		height: 0.5rem;
	}
	.rt-audio-pill__marquee {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 500;
		text-align: left;
		mask-image: linear-gradient(90deg, transparent, #000 0.75rem, #000 calc(100% - 1rem), transparent);
	}
	.rt-audio-pill__marquee-track {
		display: inline-flex;
		width: max-content;
	}
	.rt-audio-pill__marquee-line {
		flex: none;
		padding-right: 3rem;
	}
	.rt-audio-pill__marquee-text {
		margin-left: 0.75rem;
		font-weight: 400;
		color: color-mix(in srgb, var(--rt-paper) 70%, var(--rt-ink));
	}
	.rt-audio-pill__action {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2rem;
		padding: 0 0.75rem 0 0.5rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}
	.rt-audio-pill__action:active {
		scale: 0.95;
	}
	.rt-audio-pill__action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-audio-pill__glyph {
		position: relative;
		display: grid;
		place-items: center;
		width: 0.875rem;
		height: 0.875rem;
	}
	.rt-audio-pill__icon {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		opacity: 0;
		transform: scale(0.4) rotate(-40deg);
		transition:
			opacity 180ms var(--rt-motion-ease),
			transform 360ms var(--rt-motion-ease);
	}
	.rt-audio-pill__icon--on {
		opacity: 1;
		transform: none;
	}
	.rt-audio-pill__wave-wrap {
		position: relative;
		flex: none;
		display: grid;
		place-items: center;
	}
		.rt-audio-pill__compact-main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		height: 100%;
		padding: 0 0.5rem 0 0.875rem;
		border: 0;
		text-align: left;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.rt-audio-pill__skip {
		flex: none;
		position: relative;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		margin-left: 0.25rem;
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
	.rt-audio-pill__skip > :global(svg) {
		margin-right: 0.125rem;
	}
	.rt-audio-pill__skip:hover {
		background: color-mix(in srgb, var(--rt-paper) 16%, var(--rt-ink));
	}
	.rt-audio-pill__skip:active {
		scale: 0.88;
	}
	.rt-audio-pill__skip:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-audio-pill__close {
		flex: none;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		margin-right: 0.25rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: color-mix(in srgb, var(--rt-paper) 70%, var(--rt-ink));
		cursor: pointer;
		transition:
			background-color var(--rt-motion) var(--rt-motion-ease),
			color var(--rt-motion) var(--rt-motion-ease);
	}
	.rt-audio-pill__close:hover {
		background: color-mix(in srgb, var(--rt-paper) 16%, var(--rt-ink));
		color: var(--rt-paper);
	}
	.rt-audio-pill__close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-audio-pill--compact .rt-audio-pill__wave {
		width: 1.25rem;
		height: 1.25rem;
	}
	.rt-audio-pill__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		min-width: 2.125rem;
		text-align: left;
	}

	@media (max-width: 767px) {
		.rt-audio-pill__action {
			justify-content: center;
			width: 2rem;
			padding: 0;
		}
		.rt-audio-pill__label {
			display: none;
		}
	}

	.rt-audio-pill__sheet {
		position: absolute;
		z-index: 5;
		top: calc(100% + 0.5rem);
		left: 0;
		right: 0;
		overflow: hidden;
		box-sizing: border-box;
		max-height: min(24rem, 60dvh);
		overflow-y: auto;
		padding: 1.5rem 1.5rem 1.75rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-cta) 70%, var(--rt-ink));
		color: var(--rt-on-cta);
		box-shadow: var(--rt-shadow-lift);
		isolation: isolate;
	}
	.rt-audio-pill__glow-clip {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		border-radius: inherit;
		pointer-events: none;
	}
	.rt-audio-pill__glow {
		position: absolute;
		inset: -40%;
		background:
			radial-gradient(40% 40% at 25% 30%, color-mix(in srgb, var(--rt-blue) 90%, transparent), transparent 70%),
			radial-gradient(35% 35% at 75% 25%, color-mix(in srgb, var(--rt-blue-text) 70%, transparent), transparent 70%),
			radial-gradient(45% 45% at 60% 80%, color-mix(in srgb, var(--rt-ink) 80%, transparent), transparent 70%);
		pointer-events: none;
	}
	.rt-audio-pill__sheet-title {
		margin: 0 0 0.75rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.rt-audio-pill__description {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-audio-pill__word {
		transition: opacity 300ms var(--rt-motion-ease);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-audio-pill {
			animation:
				rt-audio-pill-pop 280ms var(--rt-motion-ease) backwards,
				rt-audio-pill-emerge 520ms var(--rt-motion-ease) 120ms backwards;
			transform-origin: left center;
		}
		.rt-audio-pill > :global(:not(:first-child)),
		.rt-audio-pill__compact-main > :global(:not(:first-child)) {
			animation: rt-audio-pill-reveal 260ms var(--rt-motion-ease-out) 320ms backwards;
		}
		.rt-audio-pill-wrap:has(.rt-audio-pill__main:active) .rt-audio-pill {
			scale: 0.99;
		}
		.rt-audio-pill--playing .rt-audio-pill__bar {
			animation: rt-audio-pill-bounce var(--cycle) ease-in-out var(--offset) infinite alternate;
		}
		.rt-audio-pill__dot {
			animation: rt-audio-pill-blink 1.4s ease-in-out infinite;
		}
		.rt-audio-pill--playing .rt-audio-pill__fill::after {
			content: '';
			position: absolute;
			inset: 0;
			background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--rt-paper) 55%, transparent), transparent);
			transform: translateX(-100%);
			animation: rt-audio-pill-shimmer 2.2s ease-in-out infinite;
		}
		.rt-audio-pill--loading .rt-audio-pill__fill {
			animation: rt-audio-pill-loading 900ms ease-in-out infinite;
		}
		.rt-audio-pill--playing .rt-audio-pill__marquee-track {
			animation: rt-audio-pill-marquee var(--marquee) linear infinite;
		}
		.rt-audio-pill--playing .rt-audio-pill__action {
			animation: rt-audio-pill-nudge 2.4s var(--rt-motion-ease) infinite;
		}
		.rt-audio-pill__sheet {
			animation: rt-audio-pill-sheet 420ms var(--rt-motion-ease) both;
		}
		.rt-audio-pill__glow {
			animation: rt-audio-pill-drift 14s ease-in-out infinite alternate;
		}
	}

	@keyframes rt-audio-pill-loading {
		50% {
			opacity: 0.5;
		}
	}
	@keyframes rt-audio-pill-shimmer {
		to {
			transform: translateX(100%);
		}
	}
	@keyframes rt-audio-pill-marquee {
		to {
			transform: translateX(-50%);
		}
	}
	@keyframes rt-audio-pill-nudge {
		0%,
		86%,
		100% {
			transform: none;
		}
		92% {
			transform: scale(1.07);
		}
	}
	@keyframes rt-audio-pill-bounce {
		from {
			transform: scaleY(0.22);
		}
		to {
			transform: scaleY(1);
		}
	}
	@keyframes rt-audio-pill-pop {
		from {
			opacity: 0;
			scale: 0.4;
		}
	}
	@keyframes rt-audio-pill-emerge {
		from {
			clip-path: inset(0 calc(100% - var(--rt-audio-pill-circle, 2.625rem)) 0 0 round 999px);
		}
		to {
			clip-path: inset(-2rem -2rem -2rem -2rem round 999px);
		}
	}
	@keyframes rt-audio-pill-reveal {
		from {
			opacity: 0;
		}
	}
	@keyframes rt-audio-pill-blink {
		50% {
			opacity: 0.3;
		}
	}
	@keyframes rt-audio-pill-sheet {
		from {
			opacity: 0;
			transform: translateY(-0.75rem) scale(0.97);
		}
	}
	@keyframes rt-audio-pill-drift {
		from {
			transform: translate(-6%, -4%) rotate(0deg) scale(1);
		}
		to {
			transform: translate(6%, 5%) rotate(35deg) scale(1.15);
		}
	}
</style>

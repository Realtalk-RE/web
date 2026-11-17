<script>
	import Icon from '../Icon/Icon.svelte';

	const PROCESSING_MS = 700;
	const FEED_MS = 1750;
	const STEP_COUNT = 10;
	const STEP_SPACING = 0.105;
	const STEP_BURST_SECONDS = 0.13;
	const SOUND_VOLUME = 0.22;
	const LABELS = {
		idle: 'Waiting for your answers',
		processing: 'Running the numbers',
		printing: 'Printing your receipt',
		complete: 'Receipt printed'
	};

	let {
		stage = $bindable('complete'),
		feed = 'stepped',
		animate = true,
		sound = true,
		labels = {},
		label = 'Receipt printer',
		header,
		status,
		children
	} = $props();

	const words = $derived({ ...LABELS, ...labels });
	let still = $state(false);
	const moving = $derived(animate && !still);
	const showing = $derived(stage === 'printing' || stage === 'complete');

	function playPrint() {
		const Context = window.AudioContext || window.webkitAudioContext;
		if (!Context) return () => {};
		const context = new Context();
		const length = Math.floor(context.sampleRate * STEP_BURST_SECONDS);
		const noise = context.createBuffer(1, length, context.sampleRate);
		const samples = noise.getChannelData(0);
		for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
		const master = context.createGain();
		master.gain.value = SOUND_VOLUME;
		master.connect(context.destination);
		const start = context.currentTime + 0.02;
		const feedSeconds = FEED_MS / 1000;
		for (let step = 0; step < STEP_COUNT; step++) {
			const at = start + step * STEP_SPACING * feedSeconds;
			const hiss = context.createBufferSource();
			hiss.buffer = noise;
			const band = context.createBiquadFilter();
			band.type = 'bandpass';
			band.frequency.value = 2600 + (step % 3) * 500;
			band.Q.value = 0.9;
			const motor = context.createOscillator();
			motor.type = 'square';
			motor.frequency.value = 120;
			const motorGain = context.createGain();
			motorGain.gain.value = 0.05;
			const envelope = context.createGain();
			envelope.gain.setValueAtTime(0.0001, at);
			envelope.gain.exponentialRampToValueAtTime(1, at + 0.01);
			envelope.gain.exponentialRampToValueAtTime(0.0001, at + STEP_BURST_SECONDS);
			hiss.connect(band).connect(envelope);
			motor.connect(motorGain).connect(envelope);
			envelope.connect(master);
			hiss.start(at);
			motor.start(at);
			motor.stop(at + STEP_BURST_SECONDS);
		}
		const closer = setTimeout(() => context.close(), FEED_MS + 400);
		return () => {
			clearTimeout(closer);
			context.close().catch(() => {});
		};
	}

	$effect(() => {
		if (stage !== 'printing' || !moving || !sound) return;
		try {
			return playPrint();
		} catch {
			return undefined;
		}
	});

	$effect(() => {
		const query = window.matchMedia('(prefers-reduced-motion: reduce)');
		still = query.matches;
		const update = () => (still = query.matches);
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	});

	$effect(() => {
		if (stage === 'processing') {
			if (!moving) {
				stage = 'complete';
				return;
			}
			const timer = setTimeout(() => (stage = 'printing'), PROCESSING_MS);
			return () => clearTimeout(timer);
		}
		if (stage === 'printing') {
			if (!moving) {
				stage = 'complete';
				return;
			}
			const timer = setTimeout(() => (stage = 'complete'), FEED_MS);
			return () => clearTimeout(timer);
		}
	});
</script>

<section class="rt-receipt-printer" aria-label={label} data-stage={stage}>
	<div class="rt-receipt-printer__machine">
		{#if header}
			<div class="rt-receipt-printer__header">{@render header()}</div>
		{/if}
		<div class="rt-receipt-printer__screen">
			<span
				class="rt-receipt-printer__light"
				class:rt-receipt-printer__light--done={stage === 'complete'}
				aria-hidden="true"
			>
				{#if stage === 'complete'}
					<Icon name="check" size={16} stroke={2.6} />
				{:else if stage === 'idle'}
					<span class="rt-receipt-printer__dot"></span>
				{:else}
					<span class="rt-receipt-printer__spinner" class:rt-receipt-printer__spinner--still={!moving}
					></span>
				{/if}
			</span>
			<div class="rt-receipt-printer__status" role="status" aria-live="polite">
				{#key stage}
					<span class="rt-receipt-printer__words" class:rt-receipt-printer__words--still={!moving}>
						{#if status}{@render status(stage)}{:else}{words[stage]}{/if}
					</span>
				{/key}
			</div>
		</div>
		<span class="rt-receipt-printer__slot" aria-hidden="true"></span>
	</div>

	<div class="rt-receipt-printer__output" class:rt-receipt-printer__output--idle={stage === 'idle'}>
		{#if showing}
			<span class="rt-receipt-printer__mouth" aria-hidden="true"></span>
		{/if}
		<div
			class="rt-receipt-printer__paper"
			class:rt-receipt-printer__paper--hidden={!showing}
			class:rt-receipt-printer__paper--stepped={stage === 'printing' && moving && feed === 'stepped'}
			class:rt-receipt-printer__paper--smooth={stage === 'printing' && moving && feed !== 'stepped'}
			style:animation-duration="{FEED_MS}ms"
			aria-hidden={stage !== 'complete'}
		>
			{@render children?.()}
		</div>
	</div>
</section>

<style>
	.rt-receipt-printer {
		--rt-printer-inset: 0.75rem;
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		font-family: var(--rt-font-family);
	}

	.rt-receipt-printer__machine {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--rt-printer-inset);
		width: 100%;
		padding: var(--rt-printer-inset) var(--rt-printer-inset) 2rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in oklab, var(--rt-ink) 88%, var(--rt-paper));
		box-shadow:
			var(--rt-shadow-lift),
			inset 0 1px 0 color-mix(in oklab, var(--rt-paper) 14%, transparent),
			inset 0 -1px 0 color-mix(in oklab, var(--rt-ink) 55%, transparent);
	}

	.rt-receipt-printer__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		min-height: 2.75rem;
		color: var(--rt-paper);
	}

	.rt-receipt-printer__screen {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		padding: 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - var(--rt-printer-inset));
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		color: color-mix(in oklab, var(--rt-paper) 62%, var(--rt-ink));
		box-shadow: inset 0 0 1.5rem 0.25rem color-mix(in oklab, var(--rt-ink) 52%, transparent);
	}

	.rt-receipt-printer__light {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
	}
	.rt-receipt-printer__light--done {
		color: var(--rt-up);
		animation: rt-receipt-printer-pop 160ms cubic-bezier(0.23, 1, 0.32, 1) both;
	}
	.rt-receipt-printer__spinner {
		width: 0.875rem;
		height: 0.875rem;
		border: 2px solid color-mix(in oklab, currentColor 30%, transparent);
		border-top-color: currentColor;
		border-radius: var(--rt-radius-pill);
		animation: rt-receipt-printer-spin 800ms linear infinite;
	}
	.rt-receipt-printer__spinner--still {
		animation: none;
	}

	.rt-receipt-printer__status {
		display: grid;
		flex: 1;
		min-width: 0;
		align-items: center;
	}
	.rt-receipt-printer__words {
		grid-area: 1 / 1;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-meta-size);
		line-height: 1;
		font-weight: 500;
		animation: rt-receipt-printer-rise 180ms cubic-bezier(0.23, 1, 0.32, 1) both;
	}
	.rt-receipt-printer__words--still {
		animation: none;
	}

	.rt-receipt-printer__slot {
		position: absolute;
		inset: auto 1.5rem var(--rt-printer-inset);
		z-index: 2;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		box-shadow: inset 0 1px 2px color-mix(in oklab, var(--rt-ink) 80%, transparent);
	}

	.rt-receipt-printer__output {
		position: relative;
		z-index: 3;
		width: calc(100% - 3rem);
		margin-top: calc(-1 * var(--rt-printer-inset) - 0.25rem);
		overflow: visible;
		clip-path: inset(0 -3rem -6rem -3rem);
	}
	.rt-receipt-printer__output--idle {
		height: 0;
		visibility: hidden;
	}
	.rt-receipt-printer__dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
		opacity: 0.5;
	}
	.rt-receipt-printer__mouth {
		position: absolute;
		inset: -0.25rem 0 auto;
		z-index: 2;
		height: 0.5rem;
		background: color-mix(in oklab, var(--rt-ink) 75%, transparent);
		filter: blur(6px);
		pointer-events: none;
	}

	.rt-receipt-printer__paper {
		position: relative;
		transition: opacity 160ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	.rt-receipt-printer__paper--hidden {
		opacity: 0;
		transform: translateY(calc(-100% + 2px));
	}
	.rt-receipt-printer__paper--stepped {
		animation: rt-receipt-printer-step linear both;
	}
	.rt-receipt-printer__paper--smooth {
		animation: rt-receipt-printer-glide cubic-bezier(0.77, 0, 0.175, 1) both;
	}

	@keyframes rt-receipt-printer-step {
		0% { transform: translateY(calc(-100% + 2px)); }
		7.5%, 10.5% { transform: translateY(-91%); }
		18%, 21% { transform: translateY(-81%); }
		28.5%, 31.5% { transform: translateY(-70%); }
		39%, 42% { transform: translateY(-58%); }
		49.5%, 52.5% { transform: translateY(-45%); }
		60%, 63% { transform: translateY(-32%); }
		70.5%, 73.5% { transform: translateY(-20%); }
		81%, 84% { transform: translateY(-10%); }
		91.5%, 94.5% { transform: translateY(-3%); }
		100% { transform: translateY(0); }
	}
	@keyframes rt-receipt-printer-glide {
		from { transform: translateY(calc(-100% + 2px)); }
		to { transform: translateY(0); }
	}
	@keyframes rt-receipt-printer-spin {
		to { transform: rotate(360deg); }
	}
	@keyframes rt-receipt-printer-rise {
		from { opacity: 0; transform: translateY(4px); }
		to { opacity: 1; transform: translateY(0); }
	}
	@keyframes rt-receipt-printer-pop {
		from { opacity: 0; transform: scale(0.94); }
		to { opacity: 1; transform: scale(1); }
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-receipt-printer__paper--stepped,
		.rt-receipt-printer__paper--smooth,
		.rt-receipt-printer__spinner,
		.rt-receipt-printer__words,
		.rt-receipt-printer__light--done {
			animation: none;
		}
	}
</style>

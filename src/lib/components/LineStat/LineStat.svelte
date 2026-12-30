<script>
	let {
		title = '',
		points = [],
		format = (n) => `${n}`,
		change = '',
		period = '',
		up = true,
		from = '',
		to = 'Today',
		size = 'default'
	} = $props();

	const W = 400;
	const H = 100;

	let picked = $state(-1);

	const last = $derived(points.length - 1);
	const at = $derived(picked < 0 || picked > last ? last : picked);
	const low = $derived(Math.min(...points));
	const spread = $derived(Math.max(...points) - low || 1);
	const xOf = (i) => (i / Math.max(last, 1)) * 100;
	const yOf = (value) => (1 - (value - low) / spread) * 100;
	const path = $derived(
		points
			.map(
				(value, i) =>
					`${i ? 'L' : 'M'}${((xOf(i) / 100) * W).toFixed(1)} ${((yOf(value) / 100) * H).toFixed(1)}`
			)
			.join(' ')
	);

	function pick(event) {
		const box = event.currentTarget.getBoundingClientRect();
		const share = (event.clientX - box.left) / (box.width || 1);
		picked = Math.round(Math.min(Math.max(share, 0), 1) * last);
	}

	function step(event) {
		const moves = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last };
		if (!(event.key in moves)) return;
		event.preventDefault();
		picked = Math.min(Math.max(moves[event.key], 0), last);
	}

	const release = () => (picked = -1);
</script>

<section class="rt-line-stat rt-line-stat--{size}" class:rt-line-stat--up={up} aria-label={title}>
	<div class="rt-line-stat__title">{title}</div>
	<div class="rt-line-stat__value">{format(points[at] ?? 0)}</div>
	<div class="rt-line-stat__change">
		<svg viewBox="0 0 10 9" aria-hidden="true"><path d={up ? 'M5 0 10 9H0Z' : 'M0 0H10L5 9Z'} /></svg>
		<span class="rt-line-stat__hidden">{up ? 'Up' : 'Down'}</span>
		<b>{change}</b>
		{period}
	</div>
	<div
		class="rt-line-stat__plot"
		role="slider"
		tabindex="0"
		aria-label="{title} over time"
		aria-valuemin={0}
		aria-valuemax={last}
		aria-valuenow={at}
		aria-valuetext={format(points[at] ?? 0)}
		onpointermove={pick}
		onpointerdown={pick}
		onpointerleave={release}
		onkeydown={step}
		onblur={release}
	>
		<svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" aria-hidden="true">
			<path d={path} vector-effect="non-scaling-stroke" />
		</svg>
		<span class="rt-line-stat__dot" style:left="{xOf(at)}%" style:top="{yOf(points[at] ?? low)}%"
		></span>
	</div>
	<div class="rt-line-stat__ends"><span>{from}</span><span>{to}</span></div>
</section>

<style>
	.rt-line-stat {
		--rt-line-stat-ink: var(--rt-error);
		min-width: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		color: var(--rt-ink-2);
	}

	.rt-line-stat--up {
		--rt-line-stat-ink: var(--rt-up);
	}

	.rt-line-stat__value {
		color: var(--rt-ink);
		font-size: var(--rt-h5-size);
		line-height: var(--rt-h5-line);
		letter-spacing: var(--rt-h5-tracking);
		font-weight: var(--rt-h5-weight);
		font-variant-numeric: tabular-nums;
	}

	.rt-line-stat__change b {
		color: var(--rt-line-stat-ink);
		font-weight: var(--rt-weight-semibold);
	}

	.rt-line-stat__change svg {
		width: 0.625rem;
		height: 0.5rem;
		fill: var(--rt-line-stat-ink);
	}

	.rt-line-stat__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.rt-line-stat__plot {
		position: relative;
		height: 8rem;
		margin-top: var(--rt-space-5);
		cursor: crosshair;
		touch-action: pan-y;
	}

	.rt-line-stat--large .rt-line-stat__plot {
		height: 12rem;
	}

	.rt-line-stat__plot:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-line-stat__plot svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.rt-line-stat__plot path {
		fill: none;
		stroke: var(--rt-line-stat-ink);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.rt-line-stat__dot {
		position: absolute;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-line-stat-ink);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.rt-line-stat__ends {
		display: flex;
		justify-content: space-between;
		margin-top: var(--rt-space-4);
		padding-top: var(--rt-space-2);
		border-top: 1px solid var(--rt-line);
	}
</style>

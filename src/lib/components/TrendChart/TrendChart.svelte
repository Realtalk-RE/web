<script>
	import Icon from '../Icon/Icon.svelte';
	let {
		title = '',
		value = '',
		change = '',
		up = true,
		points = [],
		min,
		max,
		yTicks = [],
		xTicks = [],
		label = '',
		tips = [],
		bleed = false,
		tone = ''
	} = $props();

	const uid = $props.id();
	const gradientId = `rt-trend-fill-${uid}`;

	const W = 400;
	const H = 196;

	const coords = $derived.by(() => {
		if (points.length < 2) return [];
		const lo = min ?? Math.min(...points);
		const hi = max ?? Math.max(...points);
		return points.map((v, i) => [
			(i / (points.length - 1)) * W,
			H - ((v - lo) / (hi - lo || 1)) * H
		]);
	});

	const path = $derived.by(() => {
		const p = coords;
		if (p.length < 2) return '';
		let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
		for (let i = 0; i < p.length - 1; i++) {
			const p0 = p[i - 1] ?? p[i];
			const p1 = p[i];
			const p2 = p[i + 1];
			const p3 = p[i + 2] ?? p2;
			const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
			const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
			d += ` C${[...c1, ...c2, ...p2].map((z) => z.toFixed(1)).join(' ')}`;
		}
		return d;
	});

	const area = $derived(path ? `${path} L${W} ${H} L0 ${H} Z` : '');

	const interactive = $derived(tips.length === points.length && points.length > 1);
	let active = $state(-1);
	const at = $derived(active >= 0 ? coords[active] : null);
	const edge = $derived(
		active < 0
			? ''
			: active / (points.length - 1) < 0.15
				? 'start'
				: active / (points.length - 1) > 0.85
					? 'end'
					: ''
	);

	function pick(event) {
		if (!interactive) return;
		const box = event.currentTarget.getBoundingClientRect();
		const x = Math.min(Math.max(event.clientX - box.left, 0), box.width);
		active = Math.round((x / (box.width || 1)) * (points.length - 1));
	}

	function step(event) {
		if (!interactive) return;
		const last = points.length - 1;
		const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -last, End: last };
		if (!(event.key in moves)) return;
		event.preventDefault();
		const from = active < 0 ? last : active;
		active = Math.min(Math.max(from + moves[event.key], 0), last);
	}
</script>

<div
	class="rt-trend-chart"
	class:rt-trend-chart--bleed={bleed}
	class:rt-trend-chart--up={up}
	style:--rt-chart-tone={tone || undefined}
>
	<div class="rt-trend-chart__head">
		<b>{title}</b>
		<span class="rt-trend-chart__value">
			{value}
			<span class="rt-trend-chart__chg" class:rt-trend-chart__chg--up={up}>
				<Icon name={up ? 'trend-up' : 'trend-down'} size={14} stroke={2.5} />{change}
			</span>
		</span>
	</div>
	<div class="rt-trend-chart__plot">
		<div class="rt-trend-chart__rules" aria-hidden="true">
			<span></span><span></span><span></span>
		</div>
		<div class="rt-trend-chart__y" aria-hidden="true">
			{#each yTicks as tick (tick)}<span>{tick}</span>{/each}
		</div>
		<svg
			class="rt-trend-chart__line"
			class:rt-trend-chart__line--up={up}
			viewBox="0 0 {W} {H}"
			preserveAspectRatio="none"
			role="img"
			aria-label={label}
		>
			<defs>
				<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="var(--rt-chart-ink)" stop-opacity="0.32" />
					<stop offset="0.6" stop-color="var(--rt-chart-ink)" stop-opacity="0.1" />
					<stop offset="1" stop-color="var(--rt-chart-ink)" stop-opacity="0" />
				</linearGradient>
			</defs>
			<path class="rt-trend-chart__area" d={area} fill="url(#{gradientId})" />
			<path class="rt-trend-chart__stroke" d={path} vector-effect="non-scaling-stroke" />
		</svg>
		{#if interactive}
			<div
				class="rt-trend-chart__hit"
				class:rt-trend-chart__hit--up={up}
				tabindex="0"
				role="slider"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={points.length - 1}
				aria-valuenow={active < 0 ? points.length - 1 : active}
				aria-valuetext={tips[active < 0 ? points.length - 1 : active]}
				onpointermove={pick}
				onpointerdown={pick}
				onpointerleave={() => (active = -1)}
				onkeydown={step}
				onfocus={() => (active = points.length - 1)}
				onblur={() => (active = -1)}
			>
				{#if at}
					<span class="rt-trend-chart__guide" style:left="{(at[0] / W) * 100}%"></span>
					<span
						class="rt-trend-chart__dot"
						style:left="{(at[0] / W) * 100}%"
						style:top="{(at[1] / H) * 100}%"
					></span>
					<span
						class="rt-trend-chart__tip rt-trend-chart__tip--{edge || 'mid'}"
						style:left="{(at[0] / W) * 100}%"
						style:top="{(at[1] / H) * 100}%">{tips[active]}</span
					>
				{/if}
			</div>
		{/if}
		<div class="rt-trend-chart__x" aria-hidden="true">
			{#each xTicks as tick (tick)}<span>{tick}</span>{/each}
		</div>
	</div>
</div>

<style>
	.rt-trend-chart {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-trend-chart__head {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.rt-trend-chart__head b {
		font-weight: 600;
	}

	.rt-trend-chart__value,
	.rt-trend-chart__chg {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.rt-trend-chart__chg {
		gap: 0.1875rem;
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-trend-chart__chg--up {
		color: var(--rt-up);
	}

	.rt-trend-chart__plot {
		position: relative;
		height: 13.75rem;
	}

	.rt-trend-chart__rules {
		position: absolute;
		inset: 0 3.5rem 1.5rem 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.rt-trend-chart__rules span {
		border-top: 1px dashed var(--rt-line);
	}

	.rt-trend-chart__y {
		position: absolute;
		right: 0;
		top: -0.5625rem;
		bottom: 0.9375rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.rt-trend-chart__y,
	.rt-trend-chart__x {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-trend-chart__line {
		position: absolute;
		left: 0;
		top: 0;
		width: calc(100% - 3.5rem);
		height: 12.25rem;
		overflow: visible;
	}

	.rt-trend-chart {
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-ink));
	}

	.rt-trend-chart--up {
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-up));
	}

	.rt-trend-chart__stroke {
		fill: none;
		stroke: var(--rt-chart-ink);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.rt-trend-chart__area {
		stroke: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-trend-chart__line {
			animation: rt-trend-chart-draw 1100ms cubic-bezier(0.65, 0, 0.35, 1) 150ms both;
		}
	}

	@keyframes rt-trend-chart-draw {
		from {
			clip-path: inset(-10% 100% -10% 0);
		}
		to {
			clip-path: inset(-10% -2% -10% 0);
		}
	}

	.rt-trend-chart__hit {
		position: absolute;
		left: 0;
		top: 0;
		width: calc(100% - 3.5rem);
		height: 12.25rem;
		cursor: crosshair;
		touch-action: pan-y;
		border-radius: var(--rt-radius-squircle-24);
	}

	.rt-trend-chart__hit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-trend-chart__guide {
		position: absolute;
		top: 0;
		bottom: 0;
		border-left: 1px solid var(--rt-line);
		pointer-events: none;
	}

	.rt-trend-chart__dot {
		position: absolute;
		width: 0.75rem;
		height: 0.75rem;
		margin: -0.375rem 0 0 -0.375rem;
		border-radius: 50%;
		background: var(--rt-chart-ink);
		box-shadow: 0 0 0 2px var(--rt-paper);
		pointer-events: none;
	}



	.rt-trend-chart__tip {
		position: absolute;
		padding: 0.25rem 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 600;
		white-space: nowrap;
		pointer-events: none;
		transform: translate(-50%, calc(-100% - 0.75rem));
	}

	.rt-trend-chart__tip--start {
		transform: translate(-0.75rem, calc(-100% - 0.75rem));
	}

	.rt-trend-chart__tip--end {
		transform: translate(calc(-100% + 0.75rem), calc(-100% - 0.75rem));
	}

	.rt-trend-chart__x {
		position: absolute;
		left: 0;
		right: 3.5rem;
		bottom: 0;
		display: flex;
		justify-content: space-between;
		padding-top: 0.25rem;
		border-top: 2px solid var(--rt-ink);
	}
	.rt-trend-chart--bleed {
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
	}
	.rt-trend-chart--bleed .rt-trend-chart__head {
		padding-inline: var(--rt-container-inset, 0rem);
	}
	.rt-trend-chart--bleed .rt-trend-chart__plot {
		margin-top: 0.5rem;
	}
	.rt-trend-chart--bleed .rt-trend-chart__line,
	.rt-trend-chart--bleed .rt-trend-chart__hit {
		width: 100%;
	}
	.rt-trend-chart--bleed .rt-trend-chart__hit {
		border-radius: 0;
		outline-offset: -2px;
	}
	.rt-trend-chart--bleed .rt-trend-chart__rules,
	.rt-trend-chart--bleed .rt-trend-chart__x {
		right: 0;
	}
	.rt-trend-chart--bleed .rt-trend-chart__x {
		padding-inline: var(--rt-container-inset, 0.5rem);
	}
	.rt-trend-chart--bleed .rt-trend-chart__y {
		right: auto;
		left: var(--rt-container-inset, 0.5rem);
		top: -1.125rem;
		bottom: 1.5rem;
		z-index: 1;
		pointer-events: none;
		text-shadow:
			0 0 4px var(--rt-paper),
			0 0 4px var(--rt-paper);
	}
	.rt-trend-chart--bleed .rt-trend-chart__y span {
		padding-inline: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
	}
	.rt-trend-chart--bleed .rt-trend-chart__tip--start {
		transform: translate(0.25rem, calc(-100% - 0.75rem));
	}
	.rt-trend-chart--bleed .rt-trend-chart__tip--end {
		transform: translate(calc(-100% - 0.25rem), calc(-100% - 0.75rem));
	}
</style>

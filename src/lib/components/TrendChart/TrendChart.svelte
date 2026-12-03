<script>
	import { Spring } from 'svelte/motion';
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
	const last = $derived(points.length - 1);

	const cursor = new Spring({ x: 1, y: 0 }, { stiffness: 0.32, damping: 0.78 });
	let shown = $state(false);
	let stroke = $state();
	let hitWidth = $state(0);
	let tipWidth = $state(0);
	let index = $state(0);

	const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function heightAt(fraction) {
		if (!stroke) return 0;
		const target = fraction * W;
		let low = 0;
		let high = stroke.getTotalLength();
		for (let i = 0; i < 18; i++) {
			const mid = (low + high) / 2;
			if (stroke.getPointAtLength(mid).x < target) low = mid;
			else high = mid;
		}
		return stroke.getPointAtLength(high).y / H;
	}

	function moveTo(fraction) {
		const x = Math.min(Math.max(fraction, 0), 1);
		index = Math.round(x * last);
		cursor.set({ x, y: heightAt(x) }, shown && !reduced() ? undefined : { instant: true });
		shown = true;
	}

	function pick(event) {
		if (!interactive) return;
		const box = event.currentTarget.getBoundingClientRect();
		moveTo((event.clientX - box.left) / (box.width || 1));
	}

	function step(event) {
		if (!interactive) return;
		const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -last, End: last };
		if (!(event.key in moves)) return;
		event.preventDefault();
		const from = shown ? index : last;
		moveTo(Math.min(Math.max(from + moves[event.key], 0), last) / last);
	}

	const tipLeft = $derived(
		Math.min(
			Math.max(cursor.current.x * hitWidth, tipWidth / 2 + 4),
			Math.max(hitWidth - tipWidth / 2 - 4, tipWidth / 2 + 4)
		)
	);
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
			{#each yTicks as tick, i (i)}
				<span style:top="{(i / Math.max(yTicks.length - 1, 1)) * 100}%">{tick}</span>
			{/each}
		</div>
		{#key points}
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
				<path
					class="rt-trend-chart__stroke"
					d={path}
					vector-effect="non-scaling-stroke"
					bind:this={stroke}
				/>
			</svg>
		{/key}
		{#if interactive}
			<div
				class="rt-trend-chart__hit"
				class:rt-trend-chart__hit--up={up}
				class:rt-trend-chart__hit--on={shown}
				tabindex="0"
				role="slider"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={last}
				aria-valuenow={shown ? index : last}
				aria-valuetext={tips[shown ? index : last]}
				bind:clientWidth={hitWidth}
				onpointermove={pick}
				onpointerdown={pick}
				onpointerleave={() => (shown = false)}
				onkeydown={step}
				onfocus={() => moveTo(1)}
				onblur={() => (shown = false)}
			>
				<span class="rt-trend-chart__guide" style:left="{cursor.current.x * 100}%"></span>
				<span
					class="rt-trend-chart__dot"
					style:left="{cursor.current.x * 100}%"
					style:top="{cursor.current.y * 100}%"
				></span>
				<span
					class="rt-trend-chart__tip"
					bind:offsetWidth={tipWidth}
					style:left="{tipLeft}px"
					style:top="{cursor.current.y * 100}%">{tips[index]}</span
				>
			</div>
		{/if}
		<div class="rt-trend-chart__x" aria-hidden="true">
			{#each xTicks as tick, i (i)}
				<span
					class:rt-trend-chart__x-first={i === 0}
					class:rt-trend-chart__x-last={i === xTicks.length - 1 && i > 0}
					style:left="{(i / Math.max(xTicks.length - 1, 1)) * 100}%">{tick}</span
				>
			{/each}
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
		color: var(--rt-error);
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
		top: 0;
		height: 12.25rem;
		width: 3.25rem;
	}

	.rt-trend-chart__y span {
		position: absolute;
		right: 0;
		white-space: nowrap;
		transform: translateY(-100%);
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
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-error));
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

	.rt-trend-chart__guide,
	.rt-trend-chart__dot,
	.rt-trend-chart__tip {
		opacity: 0;
		transition: opacity 140ms ease-out;
	}

	.rt-trend-chart__hit--on .rt-trend-chart__guide,
	.rt-trend-chart__hit--on .rt-trend-chart__dot,
	.rt-trend-chart__hit--on .rt-trend-chart__tip {
		opacity: 1;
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
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-error));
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
		height: 1.5rem;
		box-sizing: border-box;
		border-top: 2px solid var(--rt-ink);
	}

	.rt-trend-chart__x span {
		position: absolute;
		top: 0.25rem;
		white-space: nowrap;
		transform: translateX(-50%);
	}

	.rt-trend-chart__x .rt-trend-chart__x-first {
		transform: none;
	}

	.rt-trend-chart__x .rt-trend-chart__x-last {
		transform: translateX(-100%);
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
	.rt-trend-chart--bleed .rt-trend-chart__y {
		right: auto;
		left: 0.5rem;
		z-index: 1;
		pointer-events: none;
	}
	.rt-trend-chart--bleed .rt-trend-chart__y span {
		right: auto;
		left: 0;
		padding-inline: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
	}
</style>

<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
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
		xTicks = [],
		label = '',
		tips = [],
		tone = '',
		size = 'default',
		versus = null,
		legend = [],
		loading = false
	} = $props();

	const uid = $props.id();
	const gradientId = `rt-trend-fill-${uid}`;

	const W = 400;
	const H = 196;

	function project(values) {
		if (values.length < 2) return [];
		const lo = min ?? Math.min(...values);
		const hi = max ?? Math.max(...values);
		return values.map((v, i) => [
			(i / (values.length - 1)) * W,
			H - ((v - lo) / (hi - lo || 1)) * H
		]);
	}

	function smooth(p) {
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
	}

	const path = $derived(smooth(project(points)));
	const versusPath = $derived(versus ? smooth(project(versus.points)) : '');
	const area = $derived(path && !versus ? `${path} L${W} ${H} L0 ${H} Z` : '');

	const interactive = $derived(tips.length === points.length && points.length > 1);
	const last = $derived(points.length - 1);

	const cursor = new Spring({ x: 1, y: 0 }, { stiffness: 0.32, damping: 0.78 });
	let shown = $state(false);
	let stroke = $state();
	let versusStroke = $state();
	let hitWidth = $state(0);
	let tipWidth = $state(0);
	let index = $state(0);

	const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function heightAt(line, fraction) {
		if (!line) return 0;
		const target = fraction * W;
		let low = 0;
		let high = line.getTotalLength();
		for (let i = 0; i < 18; i++) {
			const mid = (low + high) / 2;
			if (line.getPointAtLength(mid).x < target) low = mid;
			else high = mid;
		}
		return line.getPointAtLength(high).y / H;
	}

	const versusY = $derived(versusStroke ? heightAt(versusStroke, cursor.current.x) : 0);

	function moveTo(fraction) {
		const x = Math.min(Math.max(fraction, 0), 1);
		index = Math.round(x * last);
		cursor.set({ x, y: heightAt(stroke, x) }, shown && !reduced() ? undefined : { instant: true });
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
	class:rt-trend-chart--up={up}
	class:rt-trend-chart--large={size === 'large'}
	style:--rt-chart-tone={tone || undefined}
>
	<div class="rt-trend-chart__head">
		<b>{#if loading && !title}<Skeleton width="10rem" />{:else}{title}{/if}</b>
		{#if loading}
			<span class="rt-trend-chart__value"><Skeleton width="9rem" /></span>
		{:else if legend.length}
			<span class="rt-trend-chart__legend">
				{#each legend as item (item.label)}
					<span class="rt-trend-chart__key" style:--rt-key-ink={item.tone}>{item.label}</span>
				{/each}
			</span>
		{:else}
			<span class="rt-trend-chart__value">
				{value}
				<span class="rt-trend-chart__chg" class:rt-trend-chart__chg--up={up}>
					<Icon name={up ? 'trend-up' : 'trend-down'} size={14} stroke={2.5} />{change}
				</span>
			</span>
		{/if}
	</div>
	<div class="rt-trend-chart__plot">
		<div class="rt-trend-chart__dots" aria-hidden="true"></div>
		{#if loading}
			<span class="rt-trend-chart__line rt-trend-chart__pending"><Skeleton kind="block" /></span>
		{:else}
		{#key points}
			<svg
				class="rt-trend-chart__line"
				class:rt-trend-chart__line--up={up}
				viewBox="0 0 {W} {H}"
				preserveAspectRatio="none"
				role="img"
				aria-label={label}
			>
				{#if !versus}
					<defs>
						<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stop-color="var(--rt-chart-ink)" stop-opacity="0.32" />
							<stop offset="0.6" stop-color="var(--rt-chart-ink)" stop-opacity="0.1" />
							<stop offset="1" stop-color="var(--rt-chart-ink)" stop-opacity="0" />
						</linearGradient>
					</defs>
					<path class="rt-trend-chart__area" d={area} fill="url(#{gradientId})" />
				{:else}
					<path
						class="rt-trend-chart__stroke"
						style:--rt-chart-ink={versus.tone}
						d={versusPath}
						vector-effect="non-scaling-stroke"
						bind:this={versusStroke}
					/>
				{/if}
				<path
					class="rt-trend-chart__stroke"
					d={path}
					vector-effect="non-scaling-stroke"
					bind:this={stroke}
				/>
			</svg>
		{/key}
		{/if}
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
				{#if versus}
					<span
						class="rt-trend-chart__dot"
						style:--rt-chart-ink={versus.tone}
						style:left="{cursor.current.x * 100}%"
						style:top="{versusY * 100}%"
					></span>
				{/if}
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
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-error));
		--rt-chart-height: 13.75rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-inline: calc(-1 * var(--rt-bleed, 0rem));
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-trend-chart--up {
		--rt-chart-ink: var(--rt-chart-tone, var(--rt-up));
	}

	.rt-trend-chart--large {
		--rt-chart-height: 16rem;
	}

	.rt-trend-chart__head {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		padding-inline: var(--rt-bleed, 0rem);
	}

	.rt-trend-chart__head b {
		font-weight: 600;
	}

	.rt-trend-chart__value,
	.rt-trend-chart__chg {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}

	.rt-trend-chart__chg {
		gap: var(--rt-space-1);
		font-weight: 600;
		color: var(--rt-error);
	}

	.rt-trend-chart__chg--up {
		color: var(--rt-up);
	}

	.rt-trend-chart__legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		font-weight: 600;
	}

	.rt-trend-chart__key {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-key-ink);
	}

	.rt-trend-chart__key::before {
		content: '';
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-key-ink);
	}

	.rt-trend-chart__plot {
		position: relative;
		height: var(--rt-chart-height);
	}

	.rt-trend-chart__dots {
		position: absolute;
		inset: 0 0 1.5rem 0;
		background-image: radial-gradient(
			circle at center,
			color-mix(in srgb, var(--rt-ink) 22%, transparent) 1px,
			transparent 1.5px
		);
		background-size: 14px 14px;
		mask-image: radial-gradient(ellipse at center, #000 0%, transparent 100%);
	}

	.rt-trend-chart__line,
	.rt-trend-chart__hit {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: calc(var(--rt-chart-height) - 1.5rem);
	}

	.rt-trend-chart__line {
		overflow: visible;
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
		.rt-trend-chart__line:not(.rt-trend-chart__pending) {
			animation: rt-trend-chart-draw var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion-press) both;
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
		cursor: crosshair;
		touch-action: pan-y;
	}

	.rt-trend-chart__hit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}

	.rt-trend-chart__guide,
	.rt-trend-chart__dot,
	.rt-trend-chart__tip {
		opacity: 0;
		transition: opacity var(--rt-motion-press) ease-out;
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
		padding: 0.25rem var(--rt-space-3);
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
		position: absolute;
		left: var(--rt-bleed, 0rem);
		right: var(--rt-bleed, 0rem);
		bottom: 0;
		height: 1.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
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
</style>

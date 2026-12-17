<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	let { data, active = 'price', loading = false } = $props();

	const PAD = { top: 12, right: 56, bottom: 28, left: 0 };
	const uid = $props.id();
	const clipId = `mchart-clip-${uid}`;
	const dotsId = `mchart-dots-${uid}`;
	const fadeId = `mchart-fade-${uid}`;

	let width = $state(640);
	const W = $derived(Math.max(280, width));
	const H = $derived(W < 520 ? 230 : 300);
	const innerH = $derived(H - PAD.top - PAD.bottom);
	const innerW = $derived(W - PAD.left - PAD.right);

	let hover = $state(null);

	const n = $derived(data.months.length);
	const fitTo = $derived(data.series.find((s) => s.id === active) ?? data.series[0]);
	const all = $derived(fitTo.pct.filter((v) => v !== null));
	const scale = $derived.by(() => {
		const lo0 = Math.min(0, ...all);
		const hi0 = Math.max(0, ...all);
		const pad = (hi0 - lo0 || 1) * 0.12;
		const lo = lo0 < 0 ? lo0 - pad : lo0;
		const hi = hi0 + pad;
		const span = hi - lo || 1;
		const step = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].find((s) => span / s <= 5) ?? 100;
		return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step };
	});
	const x = (i) => PAD.left + (n > 1 ? (i / (n - 1)) * innerW : innerW / 2);
	const y = (v) => PAD.top + ((scale.hi - v) / (scale.hi - scale.lo || 1)) * innerH;

	function path(values) {
		let d = '';
		let open = false;
		values.forEach((v, i) => {
			if (v === null) {
				open = false;
				return;
			}
			d += `${open ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
			open = true;
		});
		return d;
	}

	function band(values) {
		const points = values.flatMap((v, i) => (v === null ? [] : [[x(i), y(v)]]));
		if (points.length < 2) return '';
		const line = points.map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join('');
		const zero = y(0).toFixed(1);
		return `M${points[0][0].toFixed(1)},${zero}${line}L${points.at(-1)[0].toFixed(1)},${zero}Z`;
	}

	const picked = $derived(data.series.find((s) => s.id === active) ?? null);
	const lastIndex = (s) => s.pct.findLastIndex((v) => v !== null);
	const pct = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;

	const xTicks = $derived(n > 2 ? [0, Math.floor((n - 1) / 2), n - 1] : n === 2 ? [0, 1] : [0]);

	function move(event) {
		const box = event.currentTarget.getBoundingClientRect();
		const px = ((event.clientX - box.left) / box.width) * W;
		const i = Math.round(((px - PAD.left) / innerW) * (n - 1));
		hover = i >= 0 && i < n ? i : null;
	}
</script>

{#if loading}
	<figure class="mchart">
		<span class="mchart__svg mchart__svg--loading"><Skeleton kind="block" /></span>
		<figcaption class="mchart__caption"><Skeleton width="18rem" /></figcaption>
	</figure>
{:else}
	<figure class="mchart" bind:clientWidth={width}>
		<svg
			viewBox="0 0 {W} {H}"
			class="mchart__svg"
			role="img"
			aria-label="{picked?.label}, percent change since {data.labels[0]}"
			onpointermove={move}
			onpointerleave={() => (hover = null)}
		>
			{#each xTicks as i (i)}
				<text
					class="mchart__axis"
					x={x(i)}
					y={H - 6}
					text-anchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{data.labels[i]}</text
				>
			{/each}

			<defs>
				<pattern id={dotsId} width="14" height="14" patternUnits="userSpaceOnUse">
					<circle class="mchart__dot-bg" cx="7" cy="7" r="1" />
				</pattern>
				<radialGradient id={fadeId} cx="50%" cy="50%" r="50%">
					<stop class="mchart__fade-in" offset="0%" />
					<stop class="mchart__fade-out" offset="100%" />
				</radialGradient>
				<clipPath id={clipId}>
					<rect
						class="mchart__reveal"
						x={PAD.left}
						y={PAD.top - 4}
						width={innerW + 8}
						height={innerH + 8}
					/>
				</clipPath>
			</defs>
			<rect x={PAD.left} y={PAD.top} width={innerW} height={innerH} fill="url(#{dotsId})" />
			<rect x={PAD.left} y={PAD.top} width={innerW} height={innerH} fill="url(#{fadeId})" />
			{#if picked}
				<path
					clip-path="url(#{clipId})"
					class="mchart__band"
					d={band(picked.pct)}
					style:--chart-color={picked.color}
				/>
				<path
					clip-path="url(#{clipId})"
					class="mchart__line"
					d={path(picked.pct)}
					stroke={picked.color}
				/>
			{/if}
			{#if picked && lastIndex(picked) >= 0}
				{@const i = lastIndex(picked)}
				<circle class="mchart__end" cx={x(i)} cy={y(picked.pct[i])} r="4.5" fill={picked.color} />
				<text class="mchart__end-label" x={x(i) + 9} y={y(picked.pct[i])} dominant-baseline="middle"
					>{pct(picked.pct[i])}</text
				>
			{/if}

			{#if hover !== null && picked && picked.pct[hover] !== null}
				<line class="mchart__cross" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} />
				<circle
					class="mchart__dot"
					cx={x(hover)}
					cy={y(picked.pct[hover])}
					r="4.5"
					fill={picked.color}
				/>
			{/if}
		</svg>

		{#if hover !== null && picked && picked.raw[hover] !== null}
			<div
				class="mchart__tip"
				style:left="{(x(hover) / W) * 100}%"
				class:mchart__tip--flip={hover > n / 2}
			>
				<p class="mchart__tip-month">{data.labels[hover]}</p>
				<p class="mchart__tip-row">
					<span class="mchart__swatch" style:background={picked.color}></span>
					{picked.label}
				</p>
				<p class="mchart__tip-value">{picked.long(picked.raw[hover])}</p>
			</div>
		{/if}

		<figcaption class="mchart__caption">
			{picked?.label}, change since {data.labels[0]}
		</figcaption>

		<table class="mchart__table">
			<caption>Your market by month</caption>
			<thead>
				<tr>
					<th scope="col">Month</th>
					{#each data.series as s (s.id)}<th scope="col">{s.label}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each data.labels as label, i (label)}
					<tr>
						<th scope="row">{label}</th>
						{#each data.series as s (s.id)}<td>{s.raw[i] === null ? '—' : s.long(s.raw[i])}</td
							>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</figure>
{/if}

<style>
	.mchart {
		position: relative;
		margin: 0;
	}
	.mchart__svg {
		display: block;
		width: 100%;
		overflow: visible;
		touch-action: pan-y;
	}
	.mchart__svg--loading {
		height: 18.75rem;
	}
	.mchart__dot-bg {
		fill: color-mix(in srgb, var(--rt-ink) 22%, transparent);
	}
	.mchart__fade-in {
		stop-color: var(--rt-paper);
		stop-opacity: 0;
	}
	.mchart__fade-out {
		stop-color: var(--rt-paper);
		stop-opacity: 1;
	}
	.mchart__band {
		fill: color-mix(in srgb, var(--chart-color) 14%, transparent);
		pointer-events: none;
	}
	.mchart__reveal {
		animation: mchart-reveal var(--rt-motion-slow) var(--rt-motion-ease) both;
	}
	@keyframes mchart-reveal {
		from {
			width: 0;
		}
	}
	.mchart__axis {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-variant-numeric: tabular-nums;
	}
	.mchart__line {
		fill: none;
		stroke-width: 2.25;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.mchart__end,
	.mchart__dot {
		stroke: var(--rt-paper);
		stroke-width: 2;
	}
	.mchart__end-label {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-title-weight);
		font-variant-numeric: tabular-nums;
	}
	.mchart__cross {
		stroke: var(--rt-ink-2);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
	.mchart__tip {
		position: absolute;
		top: 0;
		z-index: var(--rt-z-raised);
		white-space: nowrap;
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-card);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		translate: var(--rt-space-3) 0;
		pointer-events: none;
	}
	.mchart__tip--flip {
		translate: calc(-100% - var(--rt-space-3)) 0;
	}
	.mchart__tip p {
		margin: 0;
	}
	.mchart__tip .mchart__tip-month {
		margin-bottom: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.mchart__tip-row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mchart__tip .mchart__tip-value {
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		font-variant-numeric: tabular-nums;
	}
	.mchart__swatch {
		flex: none;
		width: var(--rt-space-3);
		height: var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
	}
	.mchart__caption {
		margin-top: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	@container (max-width: 32.5rem) {
		.mchart__svg--loading {
			height: 14.375rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.mchart__reveal {
			animation: none;
		}
	}
	.mchart__table {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>

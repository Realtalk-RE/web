<script>
	let { data, active = 'price' } = $props();

	const H = 240;
	const PAD = { top: 12, right: 64, bottom: 26, left: 48 };
	const MIN_WIDTH = 280;
	const TIP_GAP = 12;
	const MAX_TICKS = 5;
	const TICK_STEPS = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100];
	const innerH = H - PAD.top - PAD.bottom;

	let width = $state(640);
	let tipWidth = $state(0);
	let hover = $state(null);

	const W = $derived(Math.max(MIN_WIDTH, width));
	const innerW = $derived(W - PAD.left - PAD.right);
	const n = $derived(data.months.length);
	const last = $derived(n - 1);
	const picked = $derived(data.series.find((s) => s.id === active) ?? data.series[0]);

	const scale = $derived.by(() => {
		const values = picked.pct.filter((v) => v !== null);
		const low = Math.min(0, ...values);
		const high = Math.max(0, ...values);
		const pad = (high - low || 1) * 0.12;
		const lo = low < 0 ? low - pad : low;
		const hi = high + pad;
		const step = TICK_STEPS.find((s) => (hi - lo) / s <= MAX_TICKS) ?? TICK_STEPS.at(-1);
		return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step };
	});
	const ticks = $derived(
		Array.from(
			{ length: Math.round((scale.hi - scale.lo) / scale.step) + 1 },
			(_, i) => Math.round((scale.lo + i * scale.step) * 10) / 10
		)
	);
	const xTicks = $derived([...new Set([0, Math.floor(last / 2), last])]);

	const x = (i) => PAD.left + (last > 0 ? (i / last) * innerW : innerW / 2);
	const y = (v) => PAD.top + ((scale.hi - v) / (scale.hi - scale.lo || 1)) * innerH;
	const signed = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
	const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

	function path(values) {
		let d = '';
		let open = false;
		values.forEach((v, i) => {
			if (v !== null) d += `${open ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
			open = v !== null;
		});
		return d;
	}

	const end = $derived(picked.pct.findLastIndex((v) => v !== null));
	const shown = $derived(hover === null ? null : Math.min(hover, last));
	const tipLeft = $derived.by(() => {
		if (shown === null) return 0;
		const side = shown > last / 2 ? -tipWidth - TIP_GAP : TIP_GAP;
		return clamp(x(shown) + side, 0, W - tipWidth);
	});
	const reading = $derived.by(() => {
		const i = shown ?? last;
		const value = picked.raw[i];
		return `${data.labels[i]}: ${value === null ? 'no data' : picked.long(value)}`;
	});

	function move(event) {
		const box = event.currentTarget.getBoundingClientRect();
		hover = clamp(Math.round(((event.clientX - box.left) / (box.width || 1)) * last), 0, last);
	}

	function step(event) {
		const from = shown ?? last;
		const target = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key];
		if (target === undefined) return;
		event.preventDefault();
		hover = clamp(target, 0, last);
	}
</script>

<figure class="mchart" bind:clientWidth={width}>
	<svg viewBox="0 0 {W} {H}" class="mchart__svg" aria-hidden="true">
		{#each ticks as t (t)}
			<line
				class="mchart__grid"
				class:mchart__grid--zero={t === 0}
				x1={PAD.left}
				x2={W}
				y1={y(t)}
				y2={y(t)}
			/>
			<text
				class="mchart__axis"
				x={PAD.left - 8}
				y={y(t)}
				text-anchor="end"
				dominant-baseline="middle">{t > 0 ? '+' : ''}{t}%</text
			>
		{/each}
		{#each xTicks as i (i)}
			<text
				class="mchart__axis"
				x={x(i)}
				y={H - 6}
				text-anchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}>{data.labels[i]}</text
			>
		{/each}

		<path class="mchart__line" d={path(picked.pct)} />

		{#if end >= 0}
			<circle class="mchart__dot" cx={x(end)} cy={y(picked.pct[end])} r="4.5" />
			<text class="mchart__end" x={x(end) + 9} y={y(picked.pct[end])} dominant-baseline="middle"
				>{signed(picked.pct[end])}</text
			>
		{/if}

		{#if shown !== null}
			<line class="mchart__cross" x1={x(shown)} x2={x(shown)} y1={PAD.top} y2={H - PAD.bottom} />
			{#if picked.pct[shown] !== null}
				<circle class="mchart__dot" cx={x(shown)} cy={y(picked.pct[shown])} r="4.5" />
			{/if}
		{/if}
	</svg>

	<div
		class="mchart__hit"
		style:left="{PAD.left}px"
		style:width="{innerW}px"
		role="slider"
		tabindex="0"
		aria-label="{picked.label} by month"
		aria-valuemin={0}
		aria-valuemax={last}
		aria-valuenow={shown ?? last}
		aria-valuetext={reading}
		onpointerdown={move}
		onpointermove={move}
		onpointerleave={() => (hover = null)}
		onkeydown={step}
		onblur={() => (hover = null)}
	></div>

	{#if shown !== null}
		<div class="mchart__tip" style:left="{tipLeft}px" bind:offsetWidth={tipWidth}>
			<p class="mchart__tip-month">{data.labels[shown]}</p>
			{#each data.series as s (s.id)}
				<p class="mchart__tip-row" class:mchart__tip-row--on={s === picked}>
					<span>{s.label}</span>
					<span>{s.raw[shown] === null ? '—' : s.long(s.raw[shown])}</span>
				</p>
			{/each}
		</div>
	{/if}

	<figcaption class="mchart__caption">
		{picked.label}, change since {data.labels[0]}.
	</figcaption>

	<div class="mchart__table">
		<table>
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
	</div>
</figure>

<style>
	.mchart {
		position: relative;
		min-width: 0;
		margin: 0;
	}
	.mchart__svg {
		display: block;
		width: 100%;
		height: 240px;
	}
	.mchart__hit {
		position: absolute;
		top: 0;
		height: 240px;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.mchart__hit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.mchart__grid {
		stroke: var(--rt-line);
		stroke-width: 1;
	}
	.mchart__grid--zero {
		stroke: var(--rt-ink-2);
		stroke-opacity: 0.5;
	}
	.mchart__axis {
		fill: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
	}
	.mchart__line {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.mchart__dot {
		fill: var(--rt-blue);
		stroke: var(--rt-paper);
		stroke-width: 2;
	}
	.mchart__end {
		fill: var(--rt-ink);
		font-size: var(--rt-meta-size);
		font-weight: 600;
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
		width: max-content;
		max-width: 100%;
		padding: var(--rt-space-3) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		pointer-events: none;
	}
	.mchart__tip p {
		margin: 0;
	}
	.mchart__tip-month {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.mchart__tip-row {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		color: var(--rt-ink-2);
	}
	.mchart__tip-row--on {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.mchart__caption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mchart__table {
		position: absolute;
		top: 0;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>

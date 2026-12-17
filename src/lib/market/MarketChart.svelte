<script>
	let { data, active = 'price', onpick } = $props();

	const H = 240;
	const PAD = { top: 24, right: 0, bottom: 26, left: 0 };
	const innerH = H - PAD.top - PAD.bottom;
	const clipId = `mchart-${Math.random().toString(36).slice(2, 8)}`;

	let width = $state(640);
	const W = $derived(Math.max(280, width));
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
		return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step };
	});
	const ticks = $derived.by(() => {
		const out = [];
		for (let v = scale.lo; v <= scale.hi + 1e-9; v += scale.step) out.push(Math.round(v * 10) / 10);
		return out;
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

	const ordered = $derived([
		...data.series.filter((s) => s.id !== active),
		...data.series.filter((s) => s.id === active)
	]);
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

<figure class="mchart" bind:clientWidth={width}>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<svg
		viewBox="0 0 {W} {H}"
		class="mchart__svg"
		role="img"
		aria-label="Percent change since {data.labels[0]} for {data.series
			.map((s) => s.label)
			.join(', ')}"
		onpointermove={move}
		onpointerleave={() => (hover = null)}
	>
		{#each ticks as t (t)}
			<line
				class="mchart__grid"
				class:mchart__grid--zero={t === 0}
				x1={PAD.left}
				x2={W - PAD.right}
				y1={y(t)}
				y2={y(t)}
			/>
		{/each}
		{#each xTicks as i (i)}
			<text
				class="mchart__axis"
				x={x(i)}
				y={H - 6}
				text-anchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{data.labels[i]}</text
			>
		{/each}

		<defs>
			<clipPath id={clipId}>
				<rect x={PAD.left - 4} y={PAD.top - 4} width={innerW + 8} height={innerH + 8} />
			</clipPath>
		</defs>
		{#each ordered as s (s.id)}
			<path
				clip-path="url(#{clipId})"
				class="mchart__line"
				class:mchart__line--on={s.id === active}
				d={path(s.pct)}
				stroke={s.color}
				onclick={() => onpick?.(s.id)}
			/>
		{/each}
		{#each ticks as t (t)}
			<text class="mchart__axis" x={PAD.left} y={y(t) - 6}>{t > 0 ? '+' : ''}{t}%</text>
		{/each}

		{#if picked && lastIndex(picked) >= 0}
			{@const i = lastIndex(picked)}
			<circle class="mchart__end" cx={x(i)} cy={y(picked.pct[i])} r="4.5" fill={picked.color} />
			<text class="mchart__end-label" x={x(i)} y={y(picked.pct[i]) - 12} text-anchor="end"
				>{pct(picked.pct[i])}</text
			>
		{/if}

		{#if hover !== null}
			<line class="mchart__cross" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} />
			{#each ordered as s (s.id)}
				{#if s.pct[hover] !== null}
					<circle
						class="mchart__dot"
						cx={x(hover)}
						cy={y(s.pct[hover])}
						r={s.id === active ? 4.5 : 3.5}
						fill={s.color}
					/>
				{/if}
			{/each}
		{/if}
	</svg>

	{#if hover !== null}
		<div
			class="mchart__tip"
			style:left="{(x(hover) / W) * 100}%"
			class:mchart__tip--flip={hover > n / 2}
		>
			<p class="mchart__tip-month">{data.labels[hover]}</p>
			{#each data.series as s (s.id)}
				<p class="mchart__tip-row" class:mchart__tip-row--on={s.id === active}>
					<span class="mchart__swatch" style:background={s.color}></span>
					<span class="mchart__tip-name">{s.label}</span>
					<span class="mchart__tip-value">{s.raw[hover] === null ? '—' : s.long(s.raw[hover])}</span
					>
				</p>
			{/each}
		</div>
	{/if}

	<figcaption class="mchart__caption">
		Change since {data.labels[0]}, all four on one scale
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

<style>
	.mchart {
		position: relative;
		margin: 0;
	}
	.mchart__svg {
		display: block;
		width: 100%;
		height: 15rem;
		overflow: visible;
		touch-action: pan-y;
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
		stroke: var(--rt-paper);
		stroke-width: 4px;
		stroke-linejoin: round;
		paint-order: stroke;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-variant-numeric: tabular-nums;
	}
	.mchart__line {
		fill: none;
		stroke-width: 1.5;
		stroke-opacity: 0.45;
		stroke-linecap: round;
		stroke-linejoin: round;
		cursor: pointer;
		transition:
			stroke-opacity var(--rt-motion),
			stroke-width var(--rt-motion);
	}
	.mchart__line--on {
		stroke-width: 3;
		stroke-opacity: 1;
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
		min-width: 13rem;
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
	.mchart__tip-row--on {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.mchart__tip-value {
		margin-left: auto;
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
	.mchart__table {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>

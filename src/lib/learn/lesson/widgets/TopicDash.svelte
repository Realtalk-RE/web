<script module>
	const UNITS = {
		$: (v) => `$${v}`,
		$k: (v) => `$${v}k`,
		$T: (v) => `$${v}T`,
		'%': (v) => `${v}%`,
		h: (v) => `${v} h`,
		y: (v) => `${v} yrs`,
		k: (v) => `${v}k`
	};

	export function fmt(n, unit = '') {
		if (n < 0) return `−${fmt(-n, unit)}`;
		const v = Number.isInteger(n) ? n.toLocaleString('en-US') : String(n);
		return (UNITS[unit] ?? String)(v);
	}

	const PALETTE = [
		'var(--rt-blue)',
		'var(--rt-up)',
		'var(--rt-gold-3)',
		'var(--rt-map-ramp-3)',
		'var(--rt-gold-2)',
		'var(--rt-ink-2)'
	];

	const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
</script>

<script>
	import Scene from '../Scene.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';

	let { spec } = $props();

	const choices = $derived(
		{ bars: spec.rows, donut: spec.parts, table: spec.rows, dots: spec.card }[spec.kind]
	);
	const options = $derived(choices?.map(([label], i) => ({ id: String(i), label })) ?? []);
	let picked = $state(null);
	const head = $derived(
		picked == null || !choices
			? { value: spec.value, sub: spec.sub }
			: {
					value:
						typeof choices[picked][1] === 'number'
							? fmt(choices[picked][1], spec.unit)
							: choices[picked][1],
					sub: `${spec.chip} · ${choices[picked][0]}`
				}
	);

	const bars = $derived.by(() => {
		if (spec.kind !== 'bars') return null;
		const rows = spec.rows;
		const pair = rows.some((r) => r[2] != null);
		const vals = rows.flatMap((r) => [r[1], r[2] ?? 0]);
		const max = Math.max(0, ...vals);
		const min = Math.min(0, ...vals);
		const [top, bottom, x0, x1] = [100, 176, 48, 310];
		const y = (v) => top + ((max - v) / (max - min || 1)) * (bottom - top);
		const slot = (x1 - x0) / rows.length;
		const w = pair ? Math.min(10, slot / 4) : Math.min(16, slot / 2.4);
		const grid = [...new Set([max, max / 2, 0, min])].filter((v, i, a) => i === 0 || v !== a[0]);
		const hi = picked ?? spec.hi ?? rows.length - 1;
		const items = rows.map(([label, now, last], i) => {
			const cx = x0 + slot * (i + 0.5);
			const bar = (v, x) => ({
				x,
				y: Math.min(y(v), y(0)),
				h: Math.max(1, Math.abs(y(v) - y(0))),
				neg: v < 0
			});
			return {
				label,
				cx,
				now: bar(now, pair ? cx + 1 : cx - w / 2),
				last: last == null ? null : bar(last, cx - w - 1)
			};
		});
		const [label, now, last] = rows[hi];
		const change = last ? Math.round(((now - last) / Math.abs(last)) * 100) : null;
		const tipH = last == null ? 32 : 46;
		const peak = Math.min(y(Math.max(now, last ?? now)), y(0));
		return {
			items,
			w,
			pair,
			y0: y(0),
			grid: grid.map((v) => ({ v, y: y(v) })),
			tip: {
				label,
				now,
				last,
				change,
				h: tipH,
				x: items[hi].cx < 190 ? items[hi].cx + w + 6 : items[hi].cx - w - 106,
				y: clamp(peak - tipH / 2, 84, 182 - tipH)
			}
		};
	});

	const legend = $derived.by(() => {
		const now = spec.legend?.[0] ?? 'Now';
		const last = spec.legend?.[1] ?? 'Before';
		const b = 308 - last.length * 4.1;
		return { now, last, b, a: b - 16 - now.length * 4.1 };
	});

	const donut = $derived.by(() => {
		if (spec.kind !== 'donut') return null;
		const total = spec.parts.reduce((s, p) => s + p[1], 0);
		let start = 0;
		return spec.parts.map(([label, n], i) => {
			const len = (n / total) * 100;
			const seg = { label, n, len, start, color: PALETTE[i % PALETTE.length] };
			start += len;
			return seg;
		});
	});

	const dots = $derived.by(() => {
		if (spec.kind !== 'dots') return null;
		const cols = 7;
		const rows = Math.ceil(spec.total / cols);
		const sp = Math.min(22, 80 / Math.max(1, rows - 1));
		const marks = new Map(spec.marks);
		const hi = spec.hi ?? spec.done;
		return {
			r: Math.min(5, sp * 0.26),
			hi,
			list: Array.from({ length: spec.total }, (_, i) => ({
				day: i + 1,
				x: 24 + (i % cols) * sp,
				y: 100 + Math.floor(i / cols) * sp,
				done: i + 1 <= spec.done,
				mark: marks.has(i + 1)
			}))
		};
	});
</script>

<Scene label={spec.read}>
	{#snippet overlay()}
		{#if choices}
			<SortMenu
				{options}
				value={picked == null
					? spec.kind === 'bars'
						? String(spec.hi ?? choices.length - 1)
						: ''
					: String(picked)}
				summary={spec.chip}
				label={spec.chip}
				onchange={(id) => (picked = Number(id))}
			/>
		{/if}
	{/snippet}
	<svg viewBox="0 0 320 200" class="dash">
		{#if bars?.pair}
			<g class="legend" font-size="7.5">
				<circle cx={legend.a - 6} cy="21.5" r="2.5" class="fill-ink" />
				<text x={legend.a} y="24" class="muted">{legend.now}</text>
				<circle cx={legend.b - 6} cy="21.5" r="2.5" class="fill-last" />
				<text x={legend.b} y="24" class="muted">{legend.last}</text>
			</g>
		{/if}
		<text x="13" y="60" font-size="24" class="ink value">{head.value}</text>
		<text x="14" y="75" font-size="8.5" class="muted">{head.sub}</text>

		{#if bars}
			{#each bars.grid as g, i (i)}
				<line x1="48" x2="310" y1={g.y} y2={g.y} class="grid" />
				<text x="42" y={g.y + 2.5} font-size="6.5" text-anchor="end" class="muted"
					>{fmt(Math.round(g.v * 10) / 10, spec.unit)}</text
				>
			{/each}
			{#each bars.items as b, i (i)}
				{#if b.last}
					<rect
						x={b.last.x}
						y={b.last.y}
						width={bars.w}
						height={b.last.h}
						rx="1.5"
						class="bar last"
						class:neg={b.last.neg}
						style:animation-delay="{i * 50}ms"
					/>
				{/if}
				<rect
					x={b.now.x}
					y={b.now.y}
					width={bars.w}
					height={b.now.h}
					rx="1.5"
					class="bar now"
					class:neg={b.now.neg}
					style:animation-delay="{80 + i * 50}ms"
				/>
				<text x={b.cx} y="190" font-size="7" text-anchor="middle" class="muted">{b.label}</text>
			{/each}
			<g class="tip">
				<rect x={bars.tip.x} y={bars.tip.y} width="100" height={bars.tip.h} rx="6" class="card" />
				<text x={bars.tip.x + 8} y={bars.tip.y + 12} font-size="6.5" class="muted"
					>{bars.tip.label}</text
				>
				{#if bars.tip.change != null}
					<rect
						x={bars.tip.x + 66}
						y={bars.tip.y + 5}
						width="28"
						height="10"
						rx="5"
						class="delta-bg"
						class:down={bars.tip.change < 0}
					/>
					<text
						x={bars.tip.x + 80}
						y={bars.tip.y + 12.2}
						font-size="6"
						text-anchor="middle"
						class="delta"
						class:down={bars.tip.change < 0}
						>{bars.tip.change >= 0 ? '↗' : '↘'} {Math.abs(bars.tip.change)}%</text
					>
				{/if}
				<circle cx={bars.tip.x + 10} cy={bars.tip.y + 23} r="2" class="fill-ink" />
				<text x={bars.tip.x + 16} y={bars.tip.y + 25.5} font-size="8" class="ink strong"
					>{fmt(bars.tip.now, spec.unit)}</text
				>
				{#if bars.tip.last != null}
					<circle cx={bars.tip.x + 10} cy={bars.tip.y + 37} r="2" class="fill-last" />
					<text x={bars.tip.x + 16} y={bars.tip.y + 39.5} font-size="8" class="muted"
						>{fmt(bars.tip.last, spec.unit)}</text
					>
				{/if}
			</g>
		{/if}

		{#if donut}
			{#each donut as s, i (i)}
				<g class="row" style:animation-delay="{i * 60}ms">
					<rect x="16" y={97 + i * 13} width="6" height="6" rx="1.5" style:fill={s.color} />
					<text x="27" y={102.5 + i * 13} font-size="7.5" class="muted">{s.label}</text>
					<text x="168" y={102.5 + i * 13} font-size="7.5" text-anchor="end" class="ink"
						>{fmt(s.n, spec.unit)}</text
					>
				</g>
			{/each}
			<circle cx="246" cy="136" r="38" class="track" />
			{#each donut as s, i (i)}
				<circle
					cx="246"
					cy="136"
					r="38"
					pathLength="100"
					class="seg"
					style:stroke={s.color}
					stroke-dasharray="{Math.max(0.1, s.len - 1.2)} {100 - Math.max(0.1, s.len - 1.2)}"
					stroke-dashoffset={-s.start}
					transform="rotate(-90 246 136)"
					style:animation-delay="{200 + i * 120}ms"
				/>
			{/each}
			<text x="246" y="139" font-size="13" text-anchor="middle" class="ink value"
				>{spec.center}</text
			>
			<text x="246" y="150" font-size="6.5" text-anchor="middle" class="muted"
				>{spec.centerLabel ?? 'total'}</text
			>
		{/if}

		{#if dots}
			{#each dots.list as d (d.day)}
				<g class="dot" style:animation-delay="{d.day * 18}ms">
					{#if d.mark}
						<circle cx={d.x} cy={d.y} r={dots.r + 2.6} class="ring" />
					{/if}
					<circle
						cx={d.x}
						cy={d.y}
						r={d.day === dots.hi ? dots.r + 1 : dots.r}
						class={d.done ? 'fill-ink' : 'fill-off'}
					/>
				</g>
				{#if d.day === dots.hi}
					<text x={d.x} y={d.y + dots.r + 11} font-size="6.5" text-anchor="middle" class="ink"
						>Day {d.day}</text
					>
				{/if}
			{/each}
			<g class="tip">
				<rect x="180" y="92" width="130" height={22 + spec.card.length * 16} rx="6" class="card" />
				<text x="188" y="105" font-size="7" class="ink strong">{spec.cardTitle ?? 'Timeline'}</text>
				<text x="302" y="105" font-size="7" text-anchor="end" class="muted">{spec.value}</text>
				{#each spec.card as [label, val], i (i)}
					<circle cx="192" cy={120 + i * 16} r="3.5" class="avatar" />
					<text x="200" y={122.5 + i * 16} font-size="7.5" class="ink">{label}</text>
					<text x="302" y={122.5 + i * 16} font-size="7" text-anchor="end" class="muted">{val}</text
					>
				{/each}
			</g>
		{/if}

		{#if spec.kind === 'table'}
			<g font-size="7" class="muted">
				<text x="16" y="96">Item</text>
				<text x="200" y="96">Amount</text>
				<text x="300" y="96" text-anchor="end">Status</text>
			</g>
			{#each spec.rows as [desc, amount, status, tone], i (i)}
				<g class="row" style:animation-delay="{100 + i * 70}ms">
					<line x1="12" x2="308" y1={101 + i * 17} y2={101 + i * 17} class="grid solid" />
					<text
						x="16"
						y={113 + i * 17}
						font-size="8"
						class:ink={tone !== 'up'}
						class:up={tone === 'up'}>{desc}</text
					>
					<text
						x="200"
						y={113 + i * 17}
						font-size="8"
						class:ink={tone !== 'up'}
						class:up={tone === 'up'}>{amount}</text
					>
					<g transform="translate(292 {110 + i * 17})" class="status">
						{#if status === 'ok'}
							<path d="M -3.5 0 l 2.4 2.4 l 4.6 -4.8" />
						{:else if status === 'wait'}
							<circle r="4.2" />
							<path d="M 0 -2 v 2.4 l 1.6 1" />
						{:else}
							<circle r="4.2" />
							<path d="M -1.6 -1.6 l 3.2 3.2 M 1.6 -1.6 l -3.2 3.2" />
						{/if}
					</g>
				</g>
			{/each}
		{/if}
	</svg>
</Scene>

<style>
	.dash {
		font-family: var(--rt-font-family);
	}
	.ink {
		fill: var(--rt-ink);
	}
	.muted {
		fill: var(--rt-ink-2);
	}
	.up {
		fill: var(--rt-up);
	}
	.strong {
		font-weight: 600;
	}
	.value {
		font-weight: 600;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
	}
	.card {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 0.8;
	}
	.fill-ink {
		fill: var(--rt-ink);
	}
	.fill-last {
		fill: color-mix(in srgb, var(--rt-ink-2) 45%, transparent);
	}
	.fill-off {
		fill: color-mix(in srgb, var(--rt-ink-2) 30%, transparent);
	}
	.grid {
		stroke: var(--rt-line);
		stroke-width: 0.6;
		stroke-dasharray: 2 3;
	}
	.grid.solid {
		stroke-dasharray: none;
	}
	.bar.now {
		fill: var(--rt-ink);
	}
	.bar.last {
		fill: color-mix(in srgb, var(--rt-ink-2) 45%, transparent);
	}
	.bar.neg {
		fill: transparent;
		stroke: var(--rt-ink);
		stroke-width: 0.9;
		stroke-dasharray: 2 1.5;
	}
	.bar.last.neg {
		stroke: var(--rt-ink-2);
	}
	.delta-bg {
		fill: color-mix(in srgb, var(--rt-up) 18%, transparent);
	}
	.delta {
		fill: var(--rt-up);
		font-weight: 600;
	}
	.delta-bg.down {
		fill: color-mix(in srgb, var(--rt-ink-2) 18%, transparent);
	}
	.delta.down {
		fill: var(--rt-ink-2);
	}
	.track {
		fill: none;
		stroke: color-mix(in srgb, var(--rt-ink-2) 18%, transparent);
		stroke-width: 9;
	}
	.seg {
		fill: none;
		stroke-width: 9;
	}
	.ring {
		fill: none;
		stroke: var(--rt-ink);
		stroke-width: 1;
	}
	.avatar {
		fill: var(--rt-gold-2);
	}
	.status {
		fill: none;
		stroke: var(--rt-ink-2);
		stroke-width: 1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.bar,
	.dot,
	.tip {
		transform-box: fill-box;
	}
	@media (prefers-reduced-motion: no-preference) {
		.bar {
			transform-origin: bottom;
			animation: grow var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
		.bar.neg {
			transform-origin: top;
		}
		.tip {
			transform-origin: center;
			animation: pop var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion-slow) backwards;
		}
		.seg {
			animation: draw var(--rt-motion-slow) var(--rt-motion-ease-out) backwards;
		}
		.dot {
			transform-origin: center;
			animation: pop var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
		.row {
			animation: rise var(--rt-motion-slow) var(--rt-motion-ease-out) backwards;
		}
	}
	@keyframes grow {
		from {
			scale: 1 0;
		}
	}
	@keyframes pop {
		from {
			scale: 0.4;
			opacity: 0;
		}
	}
	@keyframes draw {
		from {
			stroke-dasharray: 0 100;
		}
	}
	@keyframes rise {
		from {
			translate: 0 6px;
			opacity: 0;
		}
	}
</style>

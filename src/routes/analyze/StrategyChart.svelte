<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	let {
		series = [],
		years = 10,
		horizons = [],
		onhorizon = () => {},
		selected = $bindable([]),
		loading = false,
		error = '',
		focus = '',
		format = compactMoney
	} = $props();

	const uid = $props.id();
	const clipId = `strategy-chart-clip-${uid}`;
	const dotsId = `strategy-chart-dots-${uid}`;
	const fadeId = `strategy-chart-fade-${uid}`;

	const looks = [
		{ color: 'var(--rt-blue)', dash: '' },
		{ color: 'var(--rt-up)', dash: '' },
		{ color: 'var(--rt-ink)', dash: '' },
		{ color: 'var(--rt-ink-2)', dash: '7 5' },
		{ color: 'var(--rt-blue)', dash: '7 5' },
		{ color: 'var(--rt-up)', dash: '7 5' },
		{ color: 'var(--rt-ink)', dash: '2 4' },
		{ color: 'var(--rt-blue)', dash: '2 4' }
	];

	const margin = { left: 0, right: 0, top: 28, bottom: 28 };
	const LABEL_GAP = 6;

	let width = $state(0);
	let hoverIndex = $state(null);
	let pointer = $state({ x: 0, y: 0 });

	function compactMoney(n) {
		const abs = Math.abs(n);
		const sign = n < 0 ? '−' : '';
		if (abs >= 1e6) return `${sign}$${trim(abs / 1e6)}M`;
		if (abs >= 1e3) return `${sign}$${trim(abs / 1e3)}K`;
		return `${sign}$${Math.round(abs)}`;
	}

	function trim(n) {
		return (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10).toString();
	}

	function niceStep(raw) {
		const power = 10 ** Math.floor(Math.log10(raw));
		const fraction = raw / power;
		const nice =
			fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
		return nice * power;
	}

	function look(id) {
		const index = series.findIndex((s) => s.id === id);
		return looks[Math.max(index, 0) % looks.length];
	}

	function toggle(id) {
		selected = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
	}

	function finalValue(s) {
		return s.points.length ? s.points[s.points.length - 1] : -Infinity;
	}

	function needsText(s) {
		const needs = Array.isArray(s.needs) ? s.needs : [];
		return needs.length
			? `Needs more numbers: ${needs.join(', ')}`
			: 'Needs more numbers before it can be projected';
	}

	const height = $derived(width < 520 ? 230 : 300);
	const plotW = $derived(Math.max(width - margin.left - margin.right, 1));
	const plotH = $derived(height - margin.top - margin.bottom);

	const drawn = $derived(
		series.filter((s) => selected.includes(s.id) && s.works !== null && s.points?.length > 1)
	);
	const ranked = $derived([...drawn].sort((a, b) => finalValue(b) - finalValue(a)));
	const best = $derived(drawn.find((s) => s.id === focus) ?? ranked[0] ?? null);
	const count = $derived(Math.max(years + 1, ...drawn.map((s) => s.points.length), 2));
	const lastIndex = $derived(count - 1);

	const scale = $derived.by(() => {
		let lo = 0;
		let hi = 0;
		for (const s of drawn) {
			for (const v of s.points) {
				if (v < lo) lo = v;
				if (v > hi) hi = v;
			}
		}
		if (best?.low?.length && best?.high?.length) {
			for (const v of best.low) if (v < lo) lo = v;
			for (const v of best.high) if (v > hi) hi = v;
		}
		if (!drawn.length) hi = 100000;
		if (hi === lo) hi = lo + 1;
		const step = niceStep((hi - lo) / 4);
		const min = Math.floor(lo / step) * step;
		const max = Math.ceil(hi / step) * step;
		const ticks = Array.from(
			{ length: Math.round((max - min) / step) + 1 },
			(_, i) => min + i * step
		);
		return { min, max, ticks };
	});

	const yearMarks = $derived([0, 0.5, 1].map((share) => Math.round(share * years)));
	const yearLabel = (year) => (year === 0 ? 'Today' : `Year ${year}`);
	const anchorAt = (i) => ['start', 'middle', 'end'][i];

	function x(i) {
		return margin.left + (i / lastIndex) * plotW;
	}

	function y(v) {
		return margin.top + (1 - (v - scale.min) / (scale.max - scale.min)) * plotH;
	}

	function linePath(points) {
		return points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
	}

	function bandPath(s) {
		if (!s?.low?.length || s.low.length !== s.high?.length) return '';
		const top = s.high
			.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
			.join('');
		const bottom = s.low
			.map((v, i) => `L${x(i).toFixed(1)},${y(v).toFixed(1)}`)
			.reverse()
			.join('');
		return `${top}${bottom}Z`;
	}

	const revealKey = $derived(`${drawn.map((s) => s.id).join(',')}|${years}|${width > 0}`);

	function onmove(event) {
		const box = event.currentTarget.getBoundingClientRect();
		pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
		const ratio = (event.clientX - box.left - margin.left) / plotW;
		hoverIndex = Math.min(Math.max(Math.round(ratio * lastIndex), 0), lastIndex);
	}

	const tooltipRows = $derived(
		hoverIndex === null
			? []
			: ranked
					.filter((s) => hoverIndex < s.points.length)
					.map((s) => ({ s, value: s.points[hoverIndex] }))
					.sort((a, b) => b.value - a.value)
	);
	const tooltipLeft = $derived(pointer.x > width / 2);
	const summary = $derived(
		best
			? `Projected net gain over ${years} years. ${best.name} ends at ${format(finalValue(best))}.`
			: 'Projected net gain by strategy'
	);
</script>

<div class="strategy-chart">
	<div class="strategy-chart__head">
		<span class="strategy-chart__caption"
			>What you’d be ahead after {years} years, in a typical market</span
		>
		{#if best && !loading && !error}
			<b class="strategy-chart__total">{format(finalValue(best))} with {best.name}</b>
		{/if}
	</div>

	{#if error}
		<p class="strategy-chart__error" role="status">{error}</p>
	{:else if loading}
		<div class="strategy-chart__skeleton" aria-busy="true" aria-label="Loading projections">
			<svg
				class="strategy-chart__skeleton-plot"
				viewBox="0 0 100 40"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<path
					class="strategy-chart__bone strategy-chart__bone--l1"
					pathLength="1"
					d="M0,36 C20,34 35,30 55,24 S85,12 100,8"
				/>
				<path
					class="strategy-chart__bone strategy-chart__bone--l2"
					pathLength="1"
					d="M0,36 C20,35 40,33 60,29 S88,22 100,19"
				/>
				<path
					class="strategy-chart__bone strategy-chart__bone--l3"
					pathLength="1"
					d="M0,36 C25,36 45,35 65,34 S90,32 100,31"
				/>
			</svg>
		</div>
	{:else}
		<div class="strategy-chart__stage" bind:clientWidth={width}>
			{#if width > 0}
				<svg
					class="strategy-chart__svg"
					{width}
					{height}
					viewBox="0 0 {width} {height}"
					role="img"
					aria-label={summary}
				>
					<defs>
						<pattern id={dotsId} width="14" height="14" patternUnits="userSpaceOnUse">
							<circle class="strategy-chart__dot-bg" cx="7" cy="7" r="1"></circle>
						</pattern>
						<radialGradient id={fadeId} cx="50%" cy="50%" r="50%">
							<stop class="strategy-chart__fade-in" offset="0%"></stop>
							<stop class="strategy-chart__fade-out" offset="100%"></stop>
						</radialGradient>
						<clipPath id={clipId}>
							{#key revealKey}
								<rect class="strategy-chart__reveal" x="0" y="0" {width} {height}></rect>
							{/key}
						</clipPath>
					</defs>

					<rect
						class="strategy-chart__dots"
						x={margin.left}
						y={margin.top}
						width={plotW}
						height={plotH}
						fill="url(#{dotsId})"
					></rect>
					<rect
						x={margin.left}
						y={margin.top}
						width={plotW}
						height={plotH}
						fill="url(#{fadeId})"
						pointer-events="none"
					></rect>

					{#each scale.ticks as tick (tick)}
						<line
							class="strategy-chart__grid"
							class:strategy-chart__grid--zero={tick === 0}
							x1="0"
							x2={width}
							y1={y(tick)}
							y2={y(tick)}
						/>
						<text class="strategy-chart__label" x="0" y={y(tick) - LABEL_GAP}>{format(tick)}</text>
					{/each}
					{#each yearMarks as year, i (year)}
						<text
							class="strategy-chart__label"
							x={x(year)}
							y={height - LABEL_GAP}
							text-anchor={anchorAt(i)}>{yearLabel(year)}</text
						>
					{/each}

					<g clip-path="url(#{clipId})">
						{#if best}
							<path
								class="strategy-chart__band"
								d={bandPath(best)}
								style:--chart-color={look(best.id).color}
							/>
						{/if}
						{#each drawn as s (s.id)}
							<path
								class="strategy-chart__line"
								d={linePath(s.points)}
								stroke={look(s.id).color}
								stroke-dasharray={look(s.id).dash || null}
							/>
						{/each}
					</g>

					{#if hoverIndex !== null}
						<line
							class="strategy-chart__cross"
							x1={x(hoverIndex)}
							x2={x(hoverIndex)}
							y1={margin.top}
							y2={margin.top + plotH}
						/>
						{#each tooltipRows as row (row.s.id)}
							<circle
								class="strategy-chart__dot"
								cx={x(hoverIndex)}
								cy={y(row.value)}
								r="4.5"
								fill={look(row.s.id).color}
							/>
						{/each}
					{/if}

					<rect
						class="strategy-chart__hit"
						x="0"
						y="0"
						{width}
						{height}
						onpointermove={onmove}
						onpointerdown={onmove}
						onpointerleave={() => (hoverIndex = null)}
						onpointercancel={() => (hoverIndex = null)}
					></rect>
				</svg>

				{#if !drawn.length}
					<p class="strategy-chart__none" role="status">Turn on a strategy below to compare</p>
				{/if}
				{#if hoverIndex !== null && tooltipRows.length}
					<div
						class="strategy-chart__tip"
						class:strategy-chart__tip--left={tooltipLeft}
						style:left="{pointer.x}px"
						style:top="{pointer.y}px"
					>
						<span class="strategy-chart__tip-year">{yearLabel(hoverIndex)}</span>
						<ul class="strategy-chart__tip-list">
							{#each tooltipRows as row (row.s.id)}
								<li class="strategy-chart__tip-row">
									<svg class="strategy-chart__key" viewBox="0 0 16 4" aria-hidden="true">
										<line
											x1="1"
											x2="15"
											y1="2"
											y2="2"
											stroke={look(row.s.id).color}
											stroke-dasharray={look(row.s.id).dash ? '4 3' : null}
										/>
									</svg>
									<span class="strategy-chart__tip-name">{row.s.name}</span>
									<span class="strategy-chart__tip-value">{format(row.value)}</span>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			{/if}
		</div>
	{/if}

	{#if drawn.length && !loading && !error}
		<p class="strategy-chart__caption">
			The shaded area is the usual range for {best.name}, from US markets since 1982.
		</p>
	{/if}

	{#if horizons.length || series.length}
		<div class="strategy-chart__foot">
			{#if horizons.length}
				<div class="strategy-chart__horizons" role="radiogroup" aria-label="Time horizon">
					{#each horizons as h (h)}
						<button
							type="button"
							role="radio"
							aria-checked={h === years}
							class="strategy-chart__horizon"
							class:strategy-chart__horizon--on={h === years}
							disabled={loading}
							onclick={() => onhorizon(h)}
						>
							{h} yr
						</button>
					{/each}
				</div>
			{/if}
			<span class="strategy-chart__divider" aria-hidden="true"></span>
			{#if loading}
				<div class="strategy-chart__toggles" aria-hidden="true">
					{#each Array.from({ length: Math.max(series.length, 4) }, (item, i) => i) as i (i)}
						<span class="strategy-chart__bone strategy-chart__bone--pill"></span>
					{/each}
				</div>
			{:else if !error}
				<div class="strategy-chart__toggles" role="group" aria-label="Strategies to compare">
					{#each series as s (s.id)}
						{@const on = selected.includes(s.id) && s.works !== null}
						<button
							type="button"
							role="checkbox"
							aria-checked={on}
							class="strategy-chart__toggle"
							class:strategy-chart__toggle--on={on}
							disabled={s.works === null}
							title={s.works === null ? needsText(s) : undefined}
							onclick={() => toggle(s.id)}
						>
							<span
								class="strategy-chart__box"
								style:--chart-color={look(s.id).color}
								aria-hidden="true"
							>
								<Icon name="check" size={14} stroke={2.6} />
							</span>
							<span>{s.name}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.strategy-chart {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	.strategy-chart__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.strategy-chart__caption {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.strategy-chart__total {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}
	.strategy-chart__grid {
		stroke: var(--rt-line);
		stroke-width: 1;
	}
	.strategy-chart__grid--zero {
		stroke: var(--rt-ink-2);
	}
	.strategy-chart__label {
		fill: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
	}
	.strategy-chart__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.strategy-chart__divider {
		flex: none;
		align-self: stretch;
		width: 1px;
		background: var(--rt-line);
	}
	@media (max-width: 40rem) {
		.strategy-chart__divider {
			display: none;
		}
		.strategy-chart .strategy-chart__toggles {
			justify-content: flex-start;
		}
	}
	.strategy-chart__horizons {
		flex: 1;
		display: flex;
		gap: var(--rt-space-5);
		padding: 0;
	}
	.strategy-chart__horizon {
		padding: 0 0 var(--rt-space-1);
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
		transition:
			color var(--rt-motion-press) ease,
			border-color 0.15s ease;
	}
	@media (hover: hover) {
		.strategy-chart__horizon:hover:not(:disabled) {
			color: var(--rt-ink);
		}
	}
	.strategy-chart__horizon--on {
		border-bottom-color: var(--rt-ink);
		color: var(--rt-ink);
	}
	.strategy-chart__horizon:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: not-allowed;
	}
	.strategy-chart__toggle {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		width: fit-content;
		height: fit-content;
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 0;
		border-radius: 1rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 0.75px transparent,
			0 0 0 2px transparent,
			0 0 0 2.75px transparent;
		transition:
			color var(--rt-motion-press) ease,
			box-shadow 0.15s ease;
	}
	@media (hover: hover) {
		.strategy-chart__toggle:hover:not(:disabled) {
			background: var(--rt-wash);
		}
	}
	.strategy-chart__box {
		display: grid;
		place-items: center;
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 0.375rem;
		corner-shape: superellipse(1.6);
		box-shadow: inset 0 0 0 1.5px var(--rt-line);
		color: transparent;
		transition:
			background-color var(--rt-motion-press) ease,
			box-shadow 0.15s ease,
			color 0.15s ease;
	}
	.strategy-chart__toggle--on .strategy-chart__box {
		background: var(--chart-color);
		box-shadow: inset 0 0 0 1.5px var(--chart-color);
		color: var(--rt-paper);
	}
	.strategy-chart__toggle--on {
		box-shadow:
			inset 0 0 0 0.75px var(--rt-line),
			0 0 0 2px var(--rt-paper),
			0 0 0 2.75px var(--rt-line);
	}
	.strategy-chart__toggle:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: not-allowed;
	}
	.strategy-chart__toggle:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.strategy-chart__toggle {
		padding: var(--rt-space-2) var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.strategy-chart__toggles {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: flex-end;
		gap: var(--rt-space-3);
		padding: var(--rt-space-1);
	}
	.strategy-chart__key {
		width: 1rem;
		height: 0.25rem;
		flex: none;
		overflow: visible;
	}
	.strategy-chart__key line {
		stroke-width: 2.5;
		stroke-linecap: round;
	}
	.strategy-chart__stage {
		position: relative;
		width: 100%;
		min-height: 14rem;
	}
	.strategy-chart__svg {
		display: block;
		overflow: visible;
		touch-action: pan-y;
		user-select: none;
	}
	.strategy-chart__fade-in {
		stop-color: var(--rt-paper);
		stop-opacity: 0;
	}
	.strategy-chart__fade-out {
		stop-color: var(--rt-paper);
		stop-opacity: 1;
	}
	.strategy-chart__dot-bg {
		fill: color-mix(in srgb, var(--rt-ink) 22%, transparent);
	}
	.strategy-chart__line {
		fill: none;
		stroke-width: 2.25;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.strategy-chart__band {
		fill: color-mix(in srgb, var(--chart-color) 14%, transparent);
		stroke: none;
	}
	.strategy-chart__cross {
		stroke: var(--rt-ink-2);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
	.strategy-chart__dot {
		stroke: var(--rt-paper);
		stroke-width: 2;
	}
	.strategy-chart__hit {
		fill: transparent;
		cursor: crosshair;
	}
	.strategy-chart__reveal {
		animation: strategy-chart-reveal var(--rt-motion-slow) var(--rt-motion-ease) both;
	}
	@keyframes strategy-chart-reveal {
		from {
			width: 0;
		}
	}
	.strategy-chart__tip {
		position: absolute;
		top: 0;
		z-index: var(--rt-z-raised);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 11rem;
		max-width: 16rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: 0.75rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		transform: translate(1rem, -50%);
		pointer-events: none;
	}
	.strategy-chart__tip--left {
		transform: translate(calc(-100% - 1rem), -50%);
	}
	.strategy-chart__tip-year {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.strategy-chart__tip-list {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.strategy-chart__tip-row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.strategy-chart__tip-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.strategy-chart__tip-value {
		margin-left: auto;
		font-weight: 600;
	}
	.strategy-chart__none {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		pointer-events: none;
	}
	.strategy-chart__error {
		margin: 0;
		padding: var(--rt-space-5) var(--rt-space-4);
		border-radius: 1rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.strategy-chart__skeleton {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.strategy-chart__skeleton-plot {
		display: block;
		width: 100%;
		height: 14rem;
		overflow: visible;
	}
	.strategy-chart__bone {
		fill: none;
		stroke: var(--rt-line);
		stroke-width: 3;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 1;
		animation: strategy-chart-bone var(--rt-motion-slow) ease-in-out infinite;
	}
	.strategy-chart__bone--l2 {
		animation-delay: 0.15s;
	}
	.strategy-chart__bone--l3 {
		animation-delay: 0.3s;
	}
	@keyframes strategy-chart-bone {
		0% {
			stroke-dashoffset: 1;
			opacity: 0.2;
		}
		50% {
			stroke-dashoffset: 0;
			opacity: 1;
		}
		100% {
			stroke-dashoffset: 0;
			opacity: 0.2;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.strategy-chart__reveal,
		.strategy-chart__bone {
			animation: none;
		}
		.strategy-chart__horizon,
		.strategy-chart__toggle {
			transition: none;
		}
	}
</style>

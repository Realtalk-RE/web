<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import CalculatorShare from '#lib/components/Calculator/CalculatorShare.svelte';
	import { cashFlow, money, termYears } from '#lib/components/Calculator/cashFlow.js';
	import { recordResult } from '#lib/calculators/pastResults.js';
	import {
		dealScore,
		equityByYear,
		GROWTH_RATE,
		LENDER_MINIMUM
	} from '#lib/calculators/dealScore.js';
	import TodaysRate from './TodaysRate.svelte';

	let { calculator, values = $bindable(), forumName = '', onpost } = $props();

	const FIELDS = $derived(
		calculator.steps.map((s) => ({
			key: s.key,
			name: s.label,
			prefix: s.prefix,
			suffix: s.suffix,
			decimal: s.suffix === '%',
			hint: s.hint,
			placeholder: s.placeholder,
			options: s.options,
			optional: !!s.canSkip || !!s.options || s.key === 'down'
		}))
	);
	const has = (key) => values[key] !== '' && values[key] != null;
	const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];

	const firstMissing = () => FIELDS.find((f) => !f.optional && !has(f.key))?.key ?? FIELDS[0].key;
	let active = $state(firstMissing());
	let pad = $state();
	let sharing = $state(false);
	let note = $state('');
	let shareBusy = $state(false);
	let shareError = $state('');
	let saved = $state(false);
	let message = $state('');

	function pick(key) {
		active = key;
		if (matchMedia('(max-width: 63.99rem)').matches)
			pad?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}

	const field = $derived(FIELDS.find((f) => f.key === active) ?? FIELDS[0]);
	const index = $derived(FIELDS.findIndex((f) => f.key === field.key));
	const missing = $derived(FIELDS.filter((f) => !f.optional && !has(f.key)));
	const ready = $derived(missing.length === 0);

	$effect(() => {
		JSON.stringify(values);
		saved = false;
	});

	function save() {
		recordResult(calculator, values);
		saved = true;
		message = 'Saved to your past results on the Saved tab.';
	}

	async function post(text) {
		shareBusy = true;
		shareError = '';
		try {
			return (await onpost(text)) !== false;
		} catch (err) {
			shareError = err?.message || 'Couldn’t post that. Try again.';
			return false;
		} finally {
			shareBusy = false;
		}
	}

	async function copyLink() {
		const params = Object.fromEntries(
			Object.entries(values).filter(([, v]) => v !== '' && v != null)
		);
		const url = `${location.origin}/analyze/${calculator.id}?${new URLSearchParams({ ...params, from: 'result' })}`;
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			return;
		}
	}

	const price = $derived(Number(values.price) || 0);
	const downPercent = $derived(values.down === '' ? 25 : Number(values.down) || 0);
	const rate = $derived(Number(values.rate) || 6.75);
	const r = $derived(cashFlow(values));
	const loan = $derived(price * (1 - downPercent / 100));
	const cashIn = $derived(price * (downPercent / 100));
	const noi = $derived(r.rent - r.tax - r.ins - r.reserves);
	const dscr = $derived(r.mortgage > 0 ? noi / r.mortgage : 0);
	const cashOnCash = $derived(cashIn > 0 ? ((r.cashFlow * 12) / cashIn) * 100 : 0);
	const capRate = $derived(price > 0 ? ((noi * 12) / price) * 100 : 0);
	const RANGES = [
		{ id: '5', label: '5Y' },
		{ id: '10', label: '10Y' },
		{ id: '20', label: '20Y' },
		{ id: '30', label: '30Y' }
	];
	const PERIODS = [
		{ id: 'month', label: 'Monthly' },
		{ id: 'year', label: 'Yearly' }
	];
	const BAR_YEARS = 5;
	let range = $state('10');
	let period = $state('month');

	const equity = $derived(
		equityByYear({
			price,
			loan,
			rate,
			payment: r.mortgage,
			years: Math.min(Number(range), termYears(values))
		})
	);
	const equityEnd = $derived(equity[equity.length - 1]);
	const equity10 = $derived(
		equityByYear({
			price,
			loan,
			rate,
			payment: r.mortgage,
			years: Math.min(10, termYears(values))
		}).at(-1)
	);
	const score = $derived(
		dealScore({
			cashFlow: r.cashFlow,
			cashOnCash,
			dscr,
			capRate,
			equityShare: price > 0 ? equity10 / price : 0,
			units: Number(values.units) || 1
		})
	);

	const up = $derived(r.cashFlow >= 0);
	const lenderPasses = $derived(dscr >= LENDER_MINIMUM);
	const lenderFill = $derived(`${Math.round(Math.max(0, Math.min(dscr / 2, 1)) * 100)}%`);

	const chart = $derived.by(() => {
		const hi = Math.max(...equity);
		const lo = Math.min(...equity);
		const span = hi - lo || 1;
		const step = 300 / Math.max(equity.length - 1, 1);
		const points = equity.map((v, i) => [i * step, 112 - ((v - lo) / span) * 104]);
		const line = points
			.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
			.join(' ');
		const [endX, endY] = points.at(-1);
		return { line, area: `${line} L300 120 L0 120 Z`, hi, lo, endX, endY };
	});

	const years = $derived.by(() => {
		const times = period === 'year' ? 12 : 1;
		return Array.from({ length: BAR_YEARS }, (_, i) => {
			const grow = Math.pow(1 + GROWTH_RATE, i);
			const rent = r.rent * grow;
			const flow = rent - r.mortgage - (r.tax + r.ins) * grow - rent * 0.15;
			return { year: i + 1, rent: rent * times, flow: flow * times };
		});
	});
	const barTop = $derived(Math.max(...years.map((y) => y.rent), 1));
	const barHeight = (v) => `${Math.max(0, (v / barTop) * 100)}%`;

	function shown(f) {
		const raw = values[f.key];
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? '';
		if (!f.optional && !has(f.key)) return 'Add it';
		if (f.key === 'tax' && raw === '') return `${money(r.tax)}/mo · estimate`;
		if (f.key === 'ins' && raw === '') return `${money(r.ins)}/mo · estimate`;
		if (f.key === 'down')
			return `${downPercent}% · ${money(cashIn)}${has('down') ? '' : ' · starting point'}`;
		if (f.prefix === '$') return `${money(Number(raw) || 0)}${f.suffix}`;
		return `${raw || 0}${f.suffix}`;
	}

	function display(f) {
		const raw = values[f.key] || '';
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? raw;
		if (!raw) return f.prefix === '$' ? `$${f.placeholder}` : `${f.placeholder}${f.suffix}`;
		if (f.prefix === '$') {
			const [whole, part] = raw.split('.');
			return `$${Number(whole || 0).toLocaleString('en-US')}${part !== undefined ? `.${part}` : ''}`;
		}
		return `${raw}${f.suffix}`;
	}

	function press(key) {
		if (field.options) return;
		const current = values[active] ?? '';
		let next = current;
		if (key === 'del') next = current.slice(0, -1);
		else if (key === '.')
			next = field.decimal && !current.includes('.') ? `${current || '0'}.` : current;
		else if (current.replace('.', '').length < 8) next = current === '0' ? key : current + key;
		values = { ...values, [active]: next };
	}

	function onkeydown(event) {
		if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (/^[0-9]$/.test(event.key)) press(event.key);
		else if (event.key === '.') press('.');
		else if (event.key === 'Backspace') press('del');
		else if (event.key === 'Enter') move(1);
		else return;
		event.preventDefault();
	}

	function move(by) {
		if (by > 0 && index === FIELDS.length - 1) {
			if (ready) save();
			return;
		}
		active = FIELDS[Math.max(0, Math.min(FIELDS.length - 1, index + by))].key;
	}
</script>

<svelte:window {onkeydown} />

<div class="quick">
	<section class="quick__top" aria-live="polite">
		<div class="quick__who">
			<span class="quick__badge"><Icon name="home" size={22} /></span>
			<span class="quick__stack">
				<h1>Your rental</h1>
				<span class="quick__meta"
					>{calculator.name}{price ? ` · ${money(price)}` : ''}{has('rent')
						? ` · ${money(r.rent)} rent`
						: ''}</span
				>
			</span>
		</div>
		{#if ready}
			<span class="quick__big"
				>{up ? '' : '−'}{money(Math.abs(r.cashFlow))}<span class="quick__per"> /mo</span></span
			>
			<span class="quick__change">
				<span class:quick__up={up}>{up ? '+' : '−'}{money(Math.abs(r.cashFlow * 12))} a year</span>
				<span class:quick__up={cashOnCash >= 0}
					>{cashOnCash >= 0 ? '▲' : '▼'} {Math.abs(cashOnCash).toFixed(1)}% cash on cash</span
				>
				<span>· After every bill</span>
			</span>
			<div class="quick__chart-wrap">
				<svg
					class="quick__chart"
					viewBox="0 0 300 120"
					preserveAspectRatio="none"
					role="img"
					aria-label={`Equity grows to ${money(equityEnd)} in ${equity.length - 1} years if the house gains ${GROWTH_RATE * 100}% a year`}
				>
					<path class="quick__chart-area" d={chart.area}></path>
					<path class="quick__chart-line" d={chart.line}></path>
				</svg>
				<span class="quick__chart-hi">{money(chart.hi)}</span>
				<span class="quick__chart-lo">{money(chart.lo)}</span>
			</div>
			<div class="quick__range">
				<span class="quick__meta">Equity if the house gains {GROWTH_RATE * 100}% a year</span>
				<SegmentedControl
					size="small"
					label="Years shown"
					options={RANGES}
					active={range}
					onchange={(next) => (range = next)}
				/>
			</div>
		{:else}
			<span class="quick__big quick__big--empty">$—<span class="quick__per"> /mo</span></span>
			<span class="quick__change"
				>Add {missing.map((f) => f.name.toLowerCase()).join(', ')} to see it</span
			>
		{/if}
	</section>

	<section class="quick__numbers" aria-label="Your numbers">
		<SectionHead title="Your numbers" level={2} />
		<ul class="quick__rows">
			{#each FIELDS as f (f.key)}
				<li>
					<button
						type="button"
						class="quick__row"
						class:quick__row--on={f.key === active}
						aria-pressed={f.key === active}
						onclick={() => pick(f.key)}
					>
						<span class="quick__row-name">{f.name}</span>
						<span class="quick__row-value" class:quick__row-value--add={!f.optional && !has(f.key)}
							>{shown(f)}</span
						>
					</button>
				</li>
			{/each}
		</ul>
		<TodaysRate {calculator} bind:values />
	</section>

	<section bind:this={pad} class="quick__pad" aria-label={`Edit ${field.name}`}>
		<span class="quick__pad-label">{field.name}</span>
		<span class="quick__pad-value" class:quick__pad-value--empty={!has(field.key)}
			>{display(field)}</span
		>
		<span class="quick__pad-hint">{field.hint}</span>
		{#if field.options}
			<div class="quick__options" role="radiogroup" aria-label={field.name}>
				{#each field.options as o (o.value)}
					<button
						type="button"
						role="radio"
						class="quick__option"
						aria-checked={String(values[field.key]) === o.value}
						onclick={() => (values = { ...values, [field.key]: o.value })}>{o.label}</button
					>
				{/each}
			</div>
		{:else}
			<div class="quick__keys">
				{#each KEYS as key (key)}
					<button
						type="button"
						class="quick__key"
						aria-label={key === 'del' ? 'Delete' : key === '.' ? 'Decimal point' : key}
						disabled={key === '.' && !field.decimal}
						onclick={() => press(key)}
					>
						{key === 'del' ? '‹' : key}
					</button>
				{/each}
			</div>
		{/if}
		<div class="quick__pad-actions">
			<Button variant="outline" disabled={index === 0} onclick={() => move(-1)}>Back</Button>
			<Button variant="secondary" onclick={() => move(1)}
				>{index === FIELDS.length - 1 ? (saved ? 'Saved' : 'Save') : 'Next'}</Button
			>
		</div>
	</section>

	<section class="quick__means" aria-label="How the deal looks">
		{#if ready}
			<div class="quick__head">
				<h2>Rent and cash flow</h2>
				<span class="quick__meta">Next {BAR_YEARS} years</span>
			</div>
			<SegmentedControl
				size="compact"
				label="Show per"
				options={PERIODS}
				active={period}
				onchange={(next) => (period = next)}
			/>
			<div
				class="quick__bars"
				role="img"
				aria-label={years
					.map((y) => `Year ${y.year}: rent ${money(y.rent)}, cash flow ${money(y.flow)}`)
					.join('; ')}
			>
				{#each years as y (y.year)}
					<div class="quick__bar-year">
						<div class="quick__bar-pair">
							<span class="quick__bar-rent" style:height={barHeight(y.rent)}></span>
							<span class="quick__bar-flow" style:height={barHeight(y.flow)}></span>
						</div>
						<span class="quick__meta">Year {y.year}</span>
					</div>
				{/each}
			</div>
			<div class="quick__legend">
				<span><i class="quick__dot quick__dot--rent"></i>Rent<b>{money(years[0].rent)}</b></span>
				<span
					><i class="quick__dot quick__dot--flow"></i>Cash flow<b>{money(years[0].flow)}</b></span
				>
			</div>

			<div class="quick__head quick__head--gap">
				<h2>The deal</h2>
				<span class="quick__meta">{score.word}</span>
			</div>
			<div class="quick__lender">
				<div class="quick__line">
					<span class="quick__row-name">Lender test · DSCR {dscr.toFixed(2)}×</span>
					<span class="quick__row-value" class:quick__up={lenderPasses}
						>{lenderPasses ? 'Passes' : `Needs ${LENDER_MINIMUM}×`}</span
					>
				</div>
				<div class="quick__bar">
					<span
						class="quick__bar-fill"
						class:quick__bar-fill--up={lenderPasses}
						style:width={lenderFill}
					></span>
				</div>
			</div>
			<div class="quick__line quick__line--rule">
				<span class="quick__row-name">Cash on cash</span>
				<span class="quick__row-value">{cashOnCash.toFixed(1)}%</span>
			</div>
			<div class="quick__line quick__line--rule">
				<span class="quick__row-name">Cap rate</span>
				<span class="quick__row-value">{capRate.toFixed(1)}%</span>
			</div>
			<div class="quick__line quick__line--rule">
				<span class="quick__row-name">Equity in 10 years</span>
				<span class="quick__row-value">{money(equity10)}</span>
			</div>

			<div class="quick__score">
				<div class="quick__line">
					<span class="quick__row-name">Deal score</span>
					<span class="quick__score-total">{score.total}<span class="quick__meta"> /100</span></span
					>
				</div>
				<div
					class="quick__steps"
					role="img"
					aria-label={`Deal score ${score.total} of 100: ${score.parts.map((p) => `${p.name} ${p.value}`).join(', ')}`}
				>
					{#each score.parts as p (p.key)}
						<div class="quick__step">
							<div class="quick__step-track">
								<span
									class="quick__step-mark"
									class:quick__step-mark--up={p.value >= 70}
									class:quick__step-mark--low={p.value < 40}
									style:bottom={`${p.value * 0.9}%`}
								></span>
							</div>
							<span class="quick__step-name">{p.name}</span>
							<span class="quick__step-value">{p.value}</span>
						</div>
					{/each}
				</div>
			</div>

			<div class="quick__actions">
				<Button variant="secondary" disabled={saved} onclick={save}
					>{saved ? 'Saved' : 'Save'}</Button
				>
				<Button variant="outline" onclick={() => (sharing = true)}>Share</Button>
			</div>
			{#if message}<span class="quick__meta" role="status">{message}</span>{/if}
		{:else}
			<p class="quick__meta">
				Add your numbers to see rent, cash flow, the lender test and the deal score.
			</p>
		{/if}
	</section>
</div>

<CalculatorShare
	bind:open={sharing}
	bind:note
	subject="Your rental"
	figure={`${up ? '' : '−'}${money(Math.abs(r.cashFlow))}/mo`}
	{up}
	{forumName}
	plain={calculator.plain?.(values, 'Your rental') ?? ''}
	busy={shareBusy}
	error={shareError}
	onpost={onpost ? post : undefined}
	onpdf={() => window.print()}
	onlink={copyLink}
	ondone={(text) => (message = text)}
/>

<style>
	.quick {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'top' 'numbers' 'pad' 'means';
		gap: var(--rt-space-6);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 64rem) {
		.quick {
			grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
			grid-template-areas: 'top pad' 'numbers pad' 'means pad';
			align-items: start;
		}
		.quick__pad {
			position: sticky;
			top: var(--rt-space-6);
		}
	}
	.quick__top {
		grid-area: top;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__who {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding-bottom: var(--rt-space-5);
	}
	.quick__who h1 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.quick__badge {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		flex: none;
	}
	.quick__big {
		font-size: calc(var(--rt-display-size) * 1.5);
		line-height: calc(var(--rt-display-line) * 1.4);
		font-weight: 500;
		letter-spacing: -0.035em;
	}
	.quick__big--empty {
		color: var(--rt-ink-2);
	}
	.quick__per {
		font-size: var(--rt-title-size);
		letter-spacing: 0;
		color: var(--rt-ink-2);
	}
	.quick__change {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	.quick__chart-wrap {
		position: relative;
		padding: var(--rt-space-5) 0 var(--rt-space-2);
	}
	.quick__chart {
		display: block;
		width: calc(100% - 4.5rem);
		height: 10rem;
		overflow: visible;
	}
	.quick__chart-hi,
	.quick__chart-lo {
		position: absolute;
		right: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.quick__chart-hi {
		top: var(--rt-space-5);
	}
	.quick__chart-lo {
		bottom: var(--rt-space-2);
	}
	.quick__range {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.quick__head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding-bottom: var(--rt-space-3);
	}
	.quick__head--gap {
		padding-top: var(--rt-space-7);
	}
	.quick__head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.quick__bars {
		display: flex;
		align-items: stretch;
		gap: var(--rt-space-4);
		height: 11rem;
		padding-top: var(--rt-space-5);
		border-bottom: 1px solid var(--rt-line);
	}
	.quick__bar-year {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.quick__bar-pair {
		flex: 1;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: var(--rt-space-1);
		width: 100%;
	}
	.quick__bar-rent,
	.quick__bar-flow {
		width: 0.875rem;
		border-radius: var(--rt-radius-pill) var(--rt-radius-pill) 0 0;
	}
	.quick__bar-rent {
		background: var(--rt-blue);
	}
	.quick__bar-flow {
		background: color-mix(in srgb, var(--rt-blue) 40%, transparent);
	}
	.quick__legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3) var(--rt-space-6);
		padding-top: var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.quick__legend span {
		display: grid;
		grid-template-columns: auto auto;
		column-gap: var(--rt-space-2);
		align-items: center;
		font-weight: 600;
	}
	.quick__legend b {
		grid-column: 2;
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.quick__dot {
		width: 0.625rem;
		height: 0.625rem;
		border-radius: var(--rt-radius-pill);
	}
	.quick__dot--rent {
		background: var(--rt-blue);
	}
	.quick__dot--flow {
		background: color-mix(in srgb, var(--rt-blue) 40%, transparent);
	}
	.quick__actions {
		display: flex;
		gap: var(--rt-space-3);
		padding: var(--rt-space-6) 0 var(--rt-space-2);
	}
	.quick__row-value--add {
		color: var(--rt-blue-text);
	}
	.quick__numbers :global(.today-rate) {
		margin-top: var(--rt-space-4);
	}
	.quick__options {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.quick__option {
		min-height: 3.5rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		cursor: pointer;
	}
	.quick__option[aria-checked='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.quick__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.quick__pad-actions :global(.rt-button),
	.quick__actions :global(.rt-button) {
		flex: 1;
	}
	.quick__numbers {
		grid-area: numbers;
	}
	.quick__means {
		grid-area: means;
		gap: 0;
		display: flex;
		flex-direction: column;
	}
	.quick__numbers :global(.rt-section-head) {
		padding: 0;
	}
	.quick__rows {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.quick__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		width: 100%;
		min-height: 3.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 0;
		border-bottom: 1px solid var(--rt-line);
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.quick__row:hover,
	.quick__row--on {
		background: var(--rt-wash);
	}
	.quick__row-name {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.quick__row-value {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-align: right;
	}
	.quick__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 400;
		letter-spacing: 0;
	}
	.quick__up {
		color: var(--rt-up);
	}
	.quick__pad {
		grid-area: pad;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--rt-space-2);
		padding: var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-align: center;
	}
	.quick__pad-label,
	.quick__pad-hint {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.quick__pad-hint {
		font-weight: 400;
		padding-bottom: var(--rt-space-4);
	}
	.quick__pad-value {
		font-size: calc(var(--rt-display-size) * 1.75);
		line-height: calc(var(--rt-display-line) * 1.6);
		font-weight: 500;
		letter-spacing: -0.04em;
		padding-top: var(--rt-space-5);
		overflow-wrap: anywhere;
	}
	.quick__pad-value--empty {
		opacity: 0.4;
	}
	.quick__keys {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--rt-space-1);
	}
	.quick__key {
		min-height: 3.5rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: 500;
		cursor: pointer;
	}
	.quick__key:hover:not(:disabled) {
		background: color-mix(in srgb, var(--rt-ink) 8%, transparent);
	}
	.quick__key:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.quick__key:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.quick__pad-actions {
		display: flex;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.quick__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	.quick__line--rule {
		min-height: 3.5rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.quick__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__lender {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.quick__bar {
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		overflow: hidden;
	}
	.quick__bar-fill {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
	}
	.quick__bar-fill--up {
		background: var(--rt-up);
	}
	.quick__score {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-6) 0 var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
	}
	.quick__score-total {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: 500;
		letter-spacing: var(--rt-display-tracking);
	}
	.quick__steps {
		display: flex;
	}
	.quick__step {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.quick__step-track {
		position: relative;
		width: 100%;
		height: 5rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.quick__step-mark {
		position: absolute;
		left: 0;
		right: 0;
		height: 0.25rem;
		background: var(--rt-ink);
	}
	.quick__step-mark--up {
		background: var(--rt-up);
	}
	.quick__step-mark--low {
		background: var(--rt-ink-2);
	}
	.quick__step-name {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 600;
		text-align: center;
	}
	.quick__step-value {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.quick__chart-line {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	.quick__chart-area {
		fill: color-mix(in srgb, var(--rt-up) 10%, transparent);
	}
</style>

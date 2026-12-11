<script>
	import Button from '#lib/components/Button/Button.svelte';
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
	const equity = $derived(
		equityByYear({
			price,
			loan,
			rate,
			payment: r.mortgage,
			years: termYears(values) >= 10 ? 10 : termYears(values)
		})
	);
	const equity10 = $derived(equity[equity.length - 1]);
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
		const lo = Math.min(...equity, 0);
		const span = hi - lo || 1;
		const step = 300 / Math.max(equity.length - 1, 1);
		const points = equity.map((v, i) => [i * step, 76 - ((v - lo) / span) * 70]);
		const line = points
			.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
			.join(' ');
		return { line, area: `${line} L300 80 L0 80 Z` };
	});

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
	<header class="quick__intro">
		<nav class="quick__trail" aria-label="Breadcrumb">
			<a href="/analyze">Analyze</a><span aria-hidden="true">›</span><span aria-current="page"
				>{calculator.name}</span
			>
		</nav>
		<h1>{calculator.name}</h1>
	</header>

	<section class="quick__hero" aria-live="polite">
		{#if ready}
			<span class="quick__hero-label">This house would make</span>
			<span class="quick__hero-value"
				>{up ? '' : '−'}{money(Math.abs(r.cashFlow))}<span class="quick__hero-per">/mo</span></span
			>
			<span class="quick__hero-note"
				>{up ? 'It pays for itself' : 'It costs you each month'} · {money(r.cashFlow * 12)} a year</span
			>
		{:else}
			<span class="quick__hero-label">What would this house make?</span>
			<span class="quick__hero-value">$—<span class="quick__hero-per">/mo</span></span>
			<span class="quick__hero-note"
				>Add {missing.map((f) => f.name.toLowerCase()).join(', ')} to see it</span
			>
		{/if}
		<div class="quick__hero-actions">
			<Button variant="inverse" disabled={!ready || saved} onclick={save}
				>{saved ? 'Saved' : 'Save'}</Button
			>
			<Button variant="inverse" disabled={!ready} onclick={() => (sharing = true)}>Share</Button>
		</div>
		{#if message}<span class="quick__hero-note" role="status">{message}</span>{/if}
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
			<Button variant="inverse" disabled={index === 0} onclick={() => move(-1)}>Back</Button>
			<Button variant="inverse" onclick={() => move(1)}
				>{index === FIELDS.length - 1 ? (saved ? 'Saved' : 'Save') : 'Next'}</Button
			>
		</div>
	</section>

	<section class="quick__means" aria-label="What it means">
		<SectionHead title="What it means" level={2} />
		{#if !ready}
			<p class="quick__meta">Add your numbers to see the lender test, deal score and equity.</p>
		{:else}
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

			<div class="quick__score">
				<div class="quick__line">
					<div class="quick__stack">
						<span class="quick__row-name">Deal score</span>
						<span class="quick__meta">{score.word}</span>
					</div>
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

			<div class="quick__equity">
				<div class="quick__line">
					<span class="quick__row-name">Equity in {equity.length - 1} years</span>
					<span class="quick__row-value">{money(equity10)}</span>
				</div>
				<svg
					class="quick__chart"
					viewBox="0 0 300 80"
					preserveAspectRatio="none"
					role="img"
					aria-label={`Equity grows to ${money(equity10)} if the house gains ${GROWTH_RATE * 100}% a year`}
				>
					<path class="quick__chart-area" d={chart.area}></path>
					<path class="quick__chart-line" d={chart.line}></path>
				</svg>
				<span class="quick__meta">If the house gains {GROWTH_RATE * 100}% a year</span>
			</div>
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
		grid-template-areas: 'intro' 'hero' 'numbers' 'pad' 'means';
		gap: var(--rt-space-6);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 64rem) {
		.quick {
			grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
			grid-template-areas: 'intro intro' 'hero pad' 'numbers pad' 'means pad';
			align-items: start;
		}
		.quick__pad {
			position: sticky;
			top: var(--rt-space-6);
		}
	}
	.quick__intro {
		grid-area: intro;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__intro h1 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-display-weight);
	}
	.quick__trail {
		display: flex;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.quick__trail a {
		color: inherit;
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
		border: 1px solid color-mix(in srgb, var(--rt-paper) 24%, transparent);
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
		background: var(--rt-paper);
		color: var(--rt-ink);
	}
	.quick__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.quick__hero {
		grid-area: hero;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.quick__hero-label,
	.quick__hero-note {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.quick__hero-value {
		font-size: calc(var(--rt-display-size) * 2.25);
		line-height: calc(var(--rt-display-line) * 2);
		font-weight: 500;
		letter-spacing: -0.045em;
	}
	.quick__hero-per {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.quick__hero-actions {
		display: flex;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.quick__hero-actions :global(.rt-button),
	.quick__pad-actions :global(.rt-button) {
		flex: 1;
	}
	.quick__numbers {
		grid-area: numbers;
	}
	.quick__means {
		grid-area: means;
		display: flex;
		flex-direction: column;
	}
	.quick__numbers :global(.rt-section-head),
	.quick__means :global(.rt-section-head) {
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
		background: var(--rt-ink);
		color: var(--rt-paper);
		text-align: center;
	}
	.quick__pad-label,
	.quick__pad-hint {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: color-mix(in srgb, var(--rt-paper) 80%, transparent);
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
		background: color-mix(in srgb, var(--rt-paper) 12%, transparent);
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
	.quick__equity {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-6);
	}
	.quick__chart {
		display: block;
		width: 100%;
		height: 6rem;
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

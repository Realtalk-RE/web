<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import CalculatorShare from '#lib/components/Calculator/CalculatorShare.svelte';
	import { money } from '#lib/components/Calculator/cashFlow.js';
	import { recordResult } from '#lib/calculators/pastResults.js';
	import { evaluateDeal, fixNumbers } from './fixNumbers.js';
	import { GROWTH_RATE, LENDER_MINIMUM } from '#lib/calculators/dealScore.js';
	import { moneyRain } from '#lib/components/Confetti/Confetti.svelte';
	import FlipNumber from './FlipNumber.svelte';
	import StrategyChart from './StrategyChart.svelte';
	import { compareStrategies, horizons, loadHistory } from './projections.js';
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import { findCalculator } from '#lib/calculators/index.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { keyClick } from './keyClick.js';
	import { success, warning } from './haptics.js';
	import { fetchHudRent, rentFor, zipFrom } from '#lib/calculators/hudRent.js';
	import TodaysRate from './TodaysRate.svelte';

	let {
		calculator,
		values = $bindable(),
		forumName = '',
		onpost,
		tabs = []
	} = $props();

	let methodId = $state(untrack(() => calculator.id));
	const methods = $derived(
		tabs.map((t) => ({
			id: t.id,
			name: t.label,
			note: findCalculator(t.id)?.note ?? '',
			calc: t.id === calculator.id ? calculator : findCalculator(t.id)
		}))
	);

	const current = $derived(methods.find((m) => m.id === methodId)?.calc ?? calculator);
	const isCash = $derived(methodId === calculator.id);

	let address = $state(untrack(() => page.url.searchParams.get('address') ?? ''));
	let hud = $state(null);

	const PROPERTY_FIELDS = [
		{
			key: 'beds',
			name: 'Bedrooms',
			prefix: '',
			suffix: '\u00a0bd',
			decimal: false,
			hint: 'Legal bedrooms only. We use it to price the rent and spot what you could change.',
			placeholder: '3',
			optional: true
		},
		{
			key: 'baths',
			name: 'Bathrooms',
			prefix: '',
			suffix: '\u00a0ba',
			decimal: true,
			hint: 'Half baths count as .5.',
			placeholder: '2',
			optional: true
		}
	];

	const FIELDS = $derived([
		...(address.trim()
			? PROPERTY_FIELDS.filter((f) => !current.steps.some((s) => s.key === f.key))
			: []),
		...current.steps.map((s) => ({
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
	]);
	const has = (key) => values[key] !== '' && values[key] != null;
	const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];

	const firstMissing = () => FIELDS.find((f) => !f.optional && !has(f.key))?.key ?? FIELDS[0].key;
	let active = $state(firstMissing());
	let pad = $state();
	let sharing = $state(false);
	let sheetId = $state('');
	let popId = $state('');
	let fix = $state(null);
	let fixSheet = $state();
	let sheet = $state();
	let chosen = $state(
		page.url.searchParams.has('picked') || FIELDS.some((f) => !f.options && has(f.key))
	);
	let addressSet = $state(untrack(() => chosen));
	let note = $state('');
	let shareBusy = $state(false);
	let shareError = $state('');
	let saved = $state(false);
	let message = $state('');

	function edit(key) {
		if (key === active) return;
		active = key;
		keyClick();
	}

	function continueFromAddress() {
		addressSet = true;
		keyClick();
		if (address.trim() && chosen) active = 'beds';
	}

	function skipAddress() {
		address = '';
		addressSet = true;
		keyClick();
	}

	$effect(() => {
		const zip = zipFrom(address);
		if (!zip) {
			hud = null;
			return;
		}
		let live = true;
		fetchHudRent(zip).then((found) => {
			if (live) hud = found ? { ...found, zip } : { zip, missing: true };
		});
		return () => {
			live = false;
		};
	});

	const bedCount = $derived(Math.round(Number(values.beds) || 0));
	const rehabMethod = $derived(methodId === 'brrrr' || methodId === 'flip');
	const ideas = $derived.by(() => {
		if (!bedCount || !hud?.rents) return [];
		const here = rentFor(hud.rents, bedCount);
		const more = rentFor(hud.rents, bedCount + 1);
		const list = [
			{
				key: 'market',
				title: `Market rent for ${bedCount} bedrooms`,
				detail: `HUD’s fair market rent near ${hud.zip} is ${money(here)}/mo.`,
				apply: { rent: String(here) }
			},
			{
				key: 'bedroom',
				title: rehabMethod ? 'Cut a room into a new bedroom' : 'Add a bedroom',
				detail: `${rehabMethod ? 'In the rehab, reshape it' : 'Reshape it'} into ${bedCount + 1} bedrooms. Rent could go to ${money(more)}/mo, ${money(more - here)} more.`,
				apply: { beds: String(bedCount + 1), rent: String(more) }
			}
		];
		if (bedCount > 1) {
			const others = Math.round((here * (bedCount - 1)) / bedCount);
			list.push({
				key: 'hack',
				title: 'Live in one, rent the rest',
				detail: `Keep one bedroom and rent ${bedCount - 1}. The others bring about ${money(others)}/mo.`,
				apply: { rent: String(others) }
			});
		}
		return list;
	});

	function applyIdea(idea) {
		values = { ...values, ...idea.apply };
		keyClick();
	}

	function pick(key) {
		edit(key);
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

	let shaking = $state(false);

	function showVerdict() {
		if (verdictGood) success();
		else warning();
		if (verdictGood || shaking) {
			sheetId = methodId;
			return;
		}
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			sheetId = methodId;
			return;
		}
		shaking = true;
		setTimeout(() => {
			shaking = false;
			sheetId = methodId;
		}, 520);
	}

	function closeOnBackdrop(event) {
		if (event.target === sheet) sheetId = '';
	}

	function shareFromSheet() {
		sheetId = '';
		sharing = true;
	}

	function save() {
		recordResult(current, values);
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

	const deal = $derived(evaluateDeal(values));
	const price = $derived(deal.price);
	const downPercent = $derived(deal.downPercent);
	const r = $derived(deal.r);
	const cashIn = $derived(deal.cashIn);
	const dscr = $derived(deal.dscr);
	const cashOnCash = $derived(deal.cashOnCash);
	const capRate = $derived(deal.capRate);
	let history = $state(null);
	let historyError = $state('');
	let horizon = $state(10);
	let compared = $state([]);

	onMount(() => {
		loadHistory().then(
			(loaded) => (history = loaded),
			() => (historyError = 'Couldn’t load market history. Try again in a moment.')
		);
	});

	const series = $derived(
		history ? compareStrategies({ values, history, years: horizon }) : []
	);

	$effect(() => {
		if (compared.length || !series.length) return;
		const working = series.filter((item) => item.works === true).slice(0, 3);
		const fallback = series.filter((item) => item.works !== null).slice(0, 1);
		const ids = (working.length ? working : fallback).map((item) => item.id);
		if (ids.length) compared = ids;
	});

	const equity10 = $derived(deal.equity10);
	const score = $derived(deal.score);

	const up = $derived(r.cashFlow >= 0);
	const good = $derived(deal.good);
	const reasons = $derived.by(() => {
		const value = (key) => score.parts.find((p) => p.key === key)?.value ?? 0;
		const list = [
			{
				key: 'cashFlow',
				title: 'Cash flow',
				detail:
					r.cashFlow >= 0
						? `You keep ${money(r.cashFlow)} a month after every bill.`
						: `You lose ${money(Math.abs(r.cashFlow))} a month after every bill.`
			},
			{
				key: 'lender',
				title: 'Lender test',
				detail: `Rent covers the loan ${dscr.toFixed(2)} times. Lenders want ${LENDER_MINIMUM} or more.`
			},
			{
				key: 'return',
				title: 'Return on your cash',
				detail: `${cashOnCash.toFixed(1)}% a year on the ${money(cashIn)} you put in.`
			},
			{
				key: 'cap',
				title: 'Cap rate',
				detail: `${capRate.toFixed(1)}% a year before the loan.`
			},
			{
				key: 'equity',
				title: 'Equity in 10 years',
				detail: `${money(equity10)} built up if the house gains ${GROWTH_RATE * 100}% a year.`
			}
		].map((reason) => ({ ...reason, ok: value(reason.key) >= 50 }));
		return list.toSorted((a, b) => (good ? b.ok - a.ok : a.ok - b.ok));
	});
	const headline = $derived(
		good ? 'Congratulations, this deal works.' : 'This deal doesn’t work yet.'
	);
	const lead = $derived(
		good
			? `${score.word}. Here’s what makes it good.`
			: score.failed
				? 'It loses money or fails the lender test. Here’s why.'
				: 'The numbers are too thin. Here’s why.'
	);

	const fixLabel = (key) => FIELDS.find((f) => f.key === key)?.name ?? key;
	const fixFormat = (key, n) => (key === 'price' || key === 'rent' ? money(n) : `${n}%`);
	const fixHeadline = $derived(
		fix?.fixed ? 'Here’s a version that works.' : 'Even with fixes, this one is tight.'
	);
	const fixLead = $derived.by(() => {
		if (!fix) return '';
		const names = fix.changes.map((c) => fixLabel(c.key).toLowerCase());
		if (!names.length) return 'None of the numbers could move to make this work.';
		const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
		return fix.fixed
			? `Moving ${list} is enough to turn it around.`
			: `We moved ${list} as far as is realistic and it still falls short.`;
	});

	function fixMine() {
		fix = fixNumbers(values);
		sheetId = '';
	}

	function useFixed() {
		values = { ...values, ...fix.patch };
		fix = null;
	}

	$effect(() => {
		if (!fixSheet) return;
		if (fix && !fixSheet.open) fixSheet.showModal();
		else if (!fix && fixSheet.open) fixSheet.close();
	});

	function outcomeFor(method) {
		const calc = method.calc;
		if (!calc) return { state: 'idle', needs: [] };
		const needs = calc.steps
			.filter((s) => !s.canSkip && !s.options && s.key !== 'down' && !has(s.key))
			.map((s) => s.label);
		if (needs.length) return { state: 'idle', needs };
		if (method.id === calculator.id) return { state: good ? 'works' : 'fails', needs: [] };
		try {
			const summary = calc.run(values);
			return { state: summary.up ? 'works' : 'fails', needs: [], summary };
		} catch {
			return { state: 'idle', needs: [] };
		}
	}

	const outcomes = $derived(Object.fromEntries(methods.map((m) => [m.id, outcomeFor(m)])));
	const workingCount = $derived(methods.filter((m) => outcomes[m.id].state === 'works').length);

	const fullHref = (id) => {
		const filled = Object.entries(values).filter(([, v]) => v !== '' && v != null);
		return `/analyze/${id}?${new URLSearchParams([...filled, ['picked', '1']])}`;
	};

	function selectMethod(id) {
		methodId = id;
		chosen = true;
		const calc = methods.find((m) => m.id === id)?.calc ?? calculator;
		const first = calc.steps.find((st) => !st.canSkip && !st.options && st.key !== 'down' && !has(st.key));
		active = address.trim() && !has('beds') ? 'beds' : (first ?? calc.steps[0]).key;
		keyClick();
	}

	const verdictGood = $derived(isCash ? good : outcomes[methodId]?.state === 'works');
	const summaryNow = $derived(outcomes[methodId]?.summary ?? null);
	const summaryFigure = $derived(summaryNow ? formatValue(summaryNow.value, summaryNow.format) : '');

	let chipShaking = $state('');

	function present(id) {
		if (outcomes[id].state !== 'fails') {
			sheetId = id;
			return;
		}
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		chipShaking = id;
		setTimeout(
			() => {
				chipShaking = '';
				sheetId = id;
			},
			calm ? 150 : 520
		);
	}

	function openMethod(id) {
		selectMethod(id);
		if (outcomes[id].state !== 'idle') present(id);
	}

	const view = $derived.by(() => {
		if (!sheetId) return null;
		if (sheetId === calculator.id) {
			return {
				current: true,
				good,
				headline,
				lead,
				figure: `${up ? '' : '−'}${money(Math.abs(r.cashFlow))}`,
				per: '/mo',
				score: `Deal score ${score.total} of 100`,
				reasons
			};
		}
		const method = methods.find((m) => m.id === sheetId);
		const summary = outcomes[sheetId]?.summary;
		if (!method || !summary) return null;
		const works = summary.up;
		return {
			current: false,
			id: method.id,
			good: works,
			headline: works ? `${method.name} works for this deal.` : `${method.name} doesn’t work for this deal.`,
			lead: summary.note ?? '',
			figure: formatValue(summary.value, summary.format),
			per: summary.per ?? '',
			score: summary.label,
			reasons: (summary.rows ?? [])
				.filter((row) => (row.value ?? row.amount) != null)
				.map((row, i) => ({
					key: `${row.label}${i}`,
					title: row.label,
					detail: formatValue(row.value ?? row.amount, row.format ?? 'money'),
					ok: null
				}))
		};
	});

	$effect(() => {
		if (!sheet) return;
		if (view && !sheet.open) {
			sheet.showModal();
			if (view.good) moneyRain();
		} else if (!view && sheet.open) sheet.close();
	});

	function shown(f) {
		const raw = values[f.key];
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? '';
		if (f.key === 'tax' && raw === '') return `${money(r.tax)}${f.suffix}`;
		if (f.key === 'ins' && raw === '') return `${money(r.ins)}${f.suffix}`;
		if (f.key === 'down') return `${downPercent}% · ${money(cashIn)}`;
		if ((raw === '' || raw == null) && f.optional && f.placeholder)
			return `${f.prefix === '$' ? '$' : ''}${f.placeholder}${f.suffix} · estimate`;
		if (f.prefix === '$') return `${money(Number(raw) || 0)}${f.suffix}`;
		return `${raw || 0}${f.suffix}`;
	}

	function display(f) {
		const raw = values[f.key] || '';
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? raw;
		if (!raw) return f.prefix === '$' ? '$0' : `0${f.suffix}`;
		if (f.prefix === '$') {
			const [whole, part] = raw.split('.');
			return `$${Number(whole || 0).toLocaleString('en-US')}${part !== undefined ? `.${part}` : ''}`;
		}
		return `${raw}${f.suffix}`;
	}

	function press(key) {
		const current = values[active] ?? '';
		if (key === 'del' && (field.options || current === '')) {
			if (index > 0) {
				edit(FIELDS[index - 1].key);
			}
			return;
		}
		if (field.options) return;
		keyClick();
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
			keyClick();
			if (ready) showVerdict();
			return;
		}
		edit(FIELDS[Math.max(0, Math.min(FIELDS.length - 1, index + by))].key);
	}
</script>

<svelte:window {onkeydown} />

{#snippet figure()}
		{#if ready && !isCash && summaryNow}
			<span class="quick__big"
				><FlipNumber text={summaryFigure} /><span class="quick__per"> {summaryNow.per ?? ''}</span></span
			>
		{:else if ready}
			<span class="quick__big"
				><FlipNumber text="{up ? '' : '−'}{money(Math.abs(r.cashFlow))}" /><span class="quick__per">
					/mo</span
				></span
			>
		{:else}
			<span class="quick__big"
				><FlipNumber text="$0" /><span class="quick__per"> /mo</span></span
			>
		{/if}
{/snippet}

<div class="quick">
	<section class="quick__top" aria-live="polite">
		<div class="quick__who">
			<span class="quick__badge"><Icon name="home" size={22} /></span>
			<span class="quick__stack">
				<h1>Your rental</h1>
				<span class="quick__sub"
					>{current.name}{price ? ` · ${money(price)}` : ''}{has('rent')
						? ` · ${money(r.rent)} rent`
						: ''}</span
				>
		{#if ready && !isCash && summaryNow}
				<span class="quick__change">
					<span class:quick__up={summaryNow.up}>{summaryNow.label}</span>
					{#if summaryNow.note}<span>· {summaryNow.note}</span>{/if}
				</span>
				{:else if ready}
				<span class="quick__change">
					<span class:quick__up={up}>{up ? '+' : '−'}{money(Math.abs(r.cashFlow * 12))} a year</span>
					<span class:quick__up={cashOnCash >= 0}
					>{cashOnCash >= 0 ? '▲' : '▼'} {Math.abs(cashOnCash).toFixed(1)}% cash on cash</span
				>
					<span>· After every bill</span>
				</span>
				{/if}
			</span>
			{#if ready}
				<span
					class="quick__who-action"
					class:quick__who-action--bad={!verdictGood}
					class:quick__who-action--shake={shaking}
				>
					<Button variant="primary" size="compact" onclick={showVerdict}>See verdict</Button>
				</span>
			{/if}
		</div>
		{#if !(isCash || !ready)}
			{@render figure()}
		{/if}
		{#if isCash || !ready}
			<StrategyChart
				{series}
				years={horizon}
				{horizons}
				onhorizon={(next) => (horizon = next)}
				bind:selected={compared}
				loading={!history && !historyError}
				error={historyError}
			>
				{#snippet lead()}
					{@render figure()}
				{/snippet}
			</StrategyChart>
		{/if}
	</section>

	<section class="quick__numbers" aria-label="Your numbers">
		<ul class="quick__rows">
			{#if addressSet}
				<li>
					<button type="button" class="quick__row" onclick={() => (addressSet = false)}>
						<span class="quick__row-name">Address</span>
						<span class="quick__row-end">
							<span class="quick__row-value quick__row-value--clip"
								>{address.trim() || 'Add it'}</span
							>
						</span>
					</button>
				</li>
			{/if}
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
						<span class="quick__row-end">
							{#if f.key === active}<span class="quick__editing">Editing</span>{/if}
							<span class="quick__row-value"
								>{shown(f)}</span
							>
						</span>
					</button>
				</li>
			{/each}
		</ul>
		{#if ideas.length}
			<div class="quick__ideas">
				<h2 class="quick__ideas-title">What you could do</h2>
				<ul class="quick__rows">
					{#each ideas as idea (idea.key)}
						<li>
							<button type="button" class="quick__row quick__idea" onclick={() => applyIdea(idea)}>
								<span class="quick__idea-text">
									<b>{idea.title}</b>
									<span class="quick__meta">{idea.detail}</span>
								</span>
								<span class="quick__idea-use">Use</span>
							</button>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
		<TodaysRate calculator={current} bind:values />
	</section>

	<section bind:this={pad} class="quick__pad" aria-label={chosen ? `Edit ${field.name}` : 'Choose a method'}>
		{#if !addressSet}
			<span class="quick__pad-label">Where is it?</span>
			<h2 class="quick__ask">Property address</h2>
			<input
				class="quick__address"
				type="text"
				autocomplete="street-address"
				aria-label="Property address"
				placeholder="123 Main St, Cleveland, OH 44102"
				bind:value={address}
				onkeydown={(event) => {
					if (event.key === 'Enter' && address.trim()) continueFromAddress();
				}}
			/>
			<span class="quick__pad-hint"
				>Optional. We use the ZIP to look up rents, and the bedrooms to suggest what you could change.</span
			>
			<div class="quick__pad-actions">
				<Button variant="outline" onclick={skipAddress}>Skip</Button>
				<Button variant="secondary" disabled={!address.trim()} onclick={continueFromAddress}
					>Continue</Button
				>
			</div>
		{:else if !chosen}
			<span class="quick__pad-label">What do you want to do?</span>
			<h2 class="quick__ask">Pick a method</h2>
			<div class="quick__choices">
				{#each methods as m (m.id)}
					<button type="button" class="quick__choice" onclick={() => selectMethod(m.id)}>
						<b>{m.name}</b>
						<span class="quick__meta">{m.note}</span>
					</button>
				{/each}
			</div>
		{:else}
			<div class="quick__chips" role="radiogroup" aria-label="Deal method">
				{#each methods as m (m.id)}
					<button
						type="button"
						role="radio"
						aria-checked={m.id === methodId}
						class="quick__chip quick__chip--{outcomes[m.id].state}"
						class:quick__chip--on={m.id === methodId}
						class:quick__chip--shake={chipShaking === m.id}
						class:quick__chip--pop={popId === m.id}
						title={outcomes[m.id].state === 'idle' && outcomes[m.id].needs.length
							? `Needs ${outcomes[m.id].needs.join(', ').toLowerCase()}`
							: undefined}
						onanimationend={(event) => {
							if (event.animationName.includes('quick-chip-pop')) popId = '';
						}}
						onclick={() => {
							popId = m.id;
							openMethod(m.id);
						}}
					>
						{#if outcomes[m.id].state === 'works'}<Icon name="check" size={14} stroke={2.6} />{/if}
						{m.name}
					</button>
				{/each}
			</div>
			{#if ready}
				<span class="quick__meta quick__works">
					{workingCount === 0
						? 'No method works for these numbers yet'
						: `${workingCount} of ${methods.length} methods work for these numbers`}
				</span>
			{/if}
			<span class="quick__pad-label">{field.name}</span>
			<span class="quick__pad-value" class:quick__pad-value--empty={!has(field.key)}
				><FlipNumber text={display(field)} />{#if !field.options}<span
						class="quick__caret"
						aria-hidden="true"
					></span>{/if}</span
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
				<Button
					variant="secondary"
					disabled={index === FIELDS.length - 1 && !ready}
					onclick={() => move(1)}>{index === FIELDS.length - 1 ? 'See verdict' : 'Next'}</Button
				>
			</div>

		{/if}
	</section>

</div>

<dialog
	bind:this={sheet}
	class="quick__sheet quick__sheet--{view?.good ? 'good' : 'bad'}"
	aria-labelledby="quick-verdict-title"
	onclose={() => (sheetId = '')}
	onclick={closeOnBackdrop}
>
	{#if view}
		<div class="quick__sheet-body">
			<span class="quick__sheet-badge" aria-hidden="true">
				<Icon name={view.good ? 'check' : 'shield-warning'} size={28} stroke={2.4} />
			</span>
			<h2 id="quick-verdict-title">{view.headline}</h2>
			{#if view.lead}<p class="quick__sheet-lead">{view.lead}</p>{/if}
			<span class="quick__sheet-figure"
				><FlipNumber text={view.figure} /><span class="quick__per"> {view.per}</span></span
			>
			<span class="quick__meta">{view.score}</span>
			<ul class="quick__reasons">
				{#each view.reasons as reason (reason.key)}
					<li class="quick__reason" class:quick__reason--ok={reason.ok}>
						<span class="quick__reason-mark" aria-hidden="true">
							{#if reason.ok === null}<span class="quick__reason-dot"></span>
							{:else}<Icon name={reason.ok ? 'check' : 'x'} size={16} stroke={2.6} />{/if}
						</span>
						<span class="quick__reason-text">
							<b>{reason.title}</b>
							<span class="quick__meta">{reason.detail}</span>
						</span>
					</li>
				{/each}
			</ul>
			<div class="quick__sheet-actions">
				<Button variant="outline" onclick={() => (sheetId = '')}
					>{view.current && !view.good ? 'Update numbers' : 'Keep editing'}</Button
				>
				{#if view.current && view.good}
					<Button variant="outline" onclick={shareFromSheet}>Share</Button>
					<Button variant="primary" disabled={saved} onclick={save}
						>{saved ? 'Saved' : 'Save'}</Button
					>
				{:else if view.current}
					<Button variant="outline" disabled={saved} onclick={save}
						>{saved ? 'Saved' : 'Save'}</Button
					>
					<Button variant="primary" onclick={fixMine}>Fix my numbers</Button>
				{:else}
					<Button variant="primary" href={fullHref(view.id)}>Open full calculator</Button>
				{/if}
			</div>
			{#if message && view.current}<span class="quick__meta" role="status">{message}</span>{/if}
		</div>
	{/if}
</dialog>

<dialog
	bind:this={fixSheet}
	class="quick__sheet quick__sheet--{fix?.fixed ? 'good' : 'bad'}"
	aria-labelledby="quick-fix-title"
	onclose={() => (fix = null)}
	onclick={(event) => {
		if (event.target === fixSheet) fix = null;
	}}
>
	{#if fix}
		<div class="quick__sheet-body">
			<span class="quick__sheet-badge" aria-hidden="true">
				<Icon name={fix.fixed ? 'check' : 'sliders'} size={28} stroke={2.4} />
			</span>
			<h2 id="quick-fix-title">{fixHeadline}</h2>
			<p class="quick__sheet-lead">{fixLead}</p>
			<div class="quick__compare" role="table" aria-label="What you entered and the fixed numbers">
				<div class="quick__compare-row quick__compare-row--head" role="row">
					<span role="columnheader"></span>
					<span role="columnheader">You entered</span>
					<span role="columnheader">Fixed</span>
				</div>
				{#each fix.changes as change (change.key)}
					<div class="quick__compare-row" role="row">
						<span role="rowheader">{fixLabel(change.key)}</span>
						<span role="cell">{fixFormat(change.key, change.from)}</span>
						<span role="cell" class="quick__compare-new">{fixFormat(change.key, change.to)}</span>
					</div>
				{/each}
				<div class="quick__compare-row quick__compare-row--result" role="row">
					<span role="rowheader">Cash flow</span>
					<span role="cell">{fix.before.r.cashFlow < 0 ? '−' : ''}{money(Math.abs(fix.before.r.cashFlow))}/mo</span>
					<span role="cell" class="quick__compare-new">{fix.after.r.cashFlow < 0 ? '−' : ''}{money(Math.abs(fix.after.r.cashFlow))}/mo</span>
				</div>
				<div class="quick__compare-row quick__compare-row--result" role="row">
					<span role="rowheader">Deal score</span>
					<span role="cell">{fix.before.score.total}</span>
					<span role="cell" class="quick__compare-new">{fix.after.score.total}</span>
				</div>
			</div>
			<div class="quick__sheet-actions">
				<Button variant="outline" onclick={() => (fix = null)}>Keep mine</Button>
				<Button variant="primary" disabled={!fix.changes.length} onclick={useFixed}
					>Use these numbers</Button
				>
			</div>
		</div>
	{/if}
</dialog>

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
		grid-template-areas: 'pad' 'top' 'numbers';
		gap: var(--rt-space-6);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 64rem) {
		.quick {
			grid-template-columns: minmax(0, 26rem) minmax(0, 1fr);
			grid-template-areas: 'pad top' 'pad numbers';
			align-items: start;
		}
		.quick__pad {
			position: sticky;
			top: var(--rt-space-6);
			box-sizing: border-box;
			height: calc(100dvh - 2 * var(--rt-space-6));
			min-height: 40rem;
			overflow-y: auto;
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
	.quick__who-action {
		align-self: flex-start;
		margin-left: auto;
	}
	.quick__who-action--bad :global(.rt-button) {
		background: var(--rt-error);
		color: var(--rt-paper);
		transition: background-color 200ms ease-out;
	}
	.quick__who-action--shake {
		animation: quick-shake 520ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
	}
	@keyframes quick-shake {
		10%,
		90% {
			transform: translateX(-2px);
		}
		20%,
		80% {
			transform: translateX(4px);
		}
		30%,
		50%,
		70% {
			transform: translateX(-8px);
		}
		40%,
		60% {
			transform: translateX(8px);
		}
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
	.quick__pad-actions :global(.rt-button) {
		flex: 1;
	}
	.quick__numbers {
		grid-area: numbers;
	}
	.quick__rows {
		display: grid;
		gap: var(--rt-space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.quick__row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		width: 100%;
		min-height: 3.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		--quick-row-radius: 1rem;
		--quick-ring-gap: 3px;
		border: 0;
		border-radius: var(--quick-row-radius);
		corner-shape: superellipse(1.6);
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 160ms ease-out,
			box-shadow 200ms ease-out,
			opacity 160ms ease-out;
	}
	.quick__row:hover {
		background: var(--rt-wash);
	}
	.quick__row--on,
	.quick__row--on:hover {
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.quick__row--on::after {
		content: '';
		position: absolute;
		inset: calc(-1 * (var(--quick-ring-gap) + 1px));
		border: 1px solid var(--rt-line);
		border-radius: calc(var(--quick-row-radius) + var(--quick-ring-gap) + 1px);
		corner-shape: superellipse(1.6);
		pointer-events: none;
	}
	.quick__row-end {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.quick__editing {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: 1.5rem;
		font-weight: 600;
	}
	.quick__editing::before {
		content: '';
		width: 0.375rem;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
		animation: quick-pulse 1.2s ease-in-out infinite;
	}
	.quick__caret {
		display: inline-block;
		width: 0.125rem;
		height: 0.9em;
		margin-left: var(--rt-space-2);
		vertical-align: -0.05em;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		animation: quick-blink 1s steps(1) infinite;
	}
	.quick__address {
		box-sizing: border-box;
		min-height: 3.5rem;
		margin-top: var(--rt-space-4);
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 0;
		border-radius: 1rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 0.75px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: left;
		transition: box-shadow 160ms ease-out;
	}
	.quick__address:focus {
		outline: none;
		box-shadow:
			inset 0 0 0 0.75px var(--rt-blue),
			0 0 0 2px var(--rt-paper),
			0 0 0 2.75px var(--rt-blue);
	}
	.quick__row-value--clip {
		max-width: 16rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.quick__ideas {
		display: grid;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-6);
	}
	.quick__ideas-title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.quick__idea-text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.quick__idea-use {
		flex: none;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: 1.5rem;
		font-weight: 600;
	}
	.quick__ask {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.quick__choices {
		display: grid;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-4);
	}
	.quick__choice {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			0 0.1875rem 0 color-mix(in srgb, var(--rt-ink) 14%, transparent);
		color: inherit;
		font: inherit;
		text-align: center;
		cursor: pointer;
		transition:
			background-color 120ms ease-out,
			translate 90ms ease-out,
			box-shadow 90ms ease-out;
	}
	.quick__choice:hover {
		background: color-mix(in srgb, var(--rt-ink) 10%, var(--rt-paper));
	}
	.quick__choice:active {
		translate: 0 0.1875rem;
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.quick__chips {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-3);
		align-self: stretch;
		padding: var(--rt-space-6) var(--rt-space-6) var(--rt-space-3);
		scroll-padding: 0 var(--rt-space-6);
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: color-mix(in srgb, var(--rt-ink) 28%, transparent) transparent;
	}
	.quick__chips::-webkit-scrollbar {
		height: 0.25rem;
	}
	.quick__chips::-webkit-scrollbar-track {
		background: transparent;
	}
	.quick__chips::-webkit-scrollbar-thumb {
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 28%, transparent);
	}
	.quick__chip {
		position: relative;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		width: fit-content;
		height: fit-content;
		min-height: 3rem;
		padding: var(--rt-space-2) var(--rt-space-4);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 200ms ease-out,
			border-color 200ms ease-out,
			color 200ms ease-out;
	}
	.quick__chip::after {
		content: '';
		position: absolute;
		inset: -2px -2px -4px;
		border-radius: inherit;
		corner-shape: inherit;
		box-shadow: 0 0 0 2px var(--rt-cta);
		opacity: 0;
		pointer-events: none;
	}
	.quick__chip:hover:not(.quick__chip--on) {
		background: var(--rt-motion-tint);
	}
	.quick__chip :global(svg) {
		color: var(--rt-up);
	}
	.quick__chip--on,
	.quick__chip--on:hover {
		border-color: var(--rt-cta);
		border-bottom-color: color-mix(in srgb, var(--rt-cta) 72%, black);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.quick__chip--on :global(svg) {
		color: var(--rt-on-cta);
	}
	@media (prefers-reduced-motion: no-preference) {
		.quick__chip--pop::after {
			animation: quick-chip-pop 520ms cubic-bezier(0.2, 0.7, 0.3, 1) both;
		}
	}
	@keyframes quick-chip-pop {
		from {
			opacity: 0.9;
			box-shadow: 0 0 0 2px var(--rt-cta);
		}
		to {
			opacity: 0;
			box-shadow: 0 0 0 10px var(--rt-cta);
		}
	}
	.quick__chip.quick__chip--shake,
	.quick__chip.quick__chip--shake:hover {
		border-color: var(--rt-error);
		border-bottom-color: color-mix(in srgb, var(--rt-error) 72%, black);
		background: var(--rt-error);
		color: var(--rt-paper);
		box-shadow: none;
		animation: quick-chip-shake 520ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
	}
	.quick__chip.quick__chip--shake :global(svg) {
		color: var(--rt-paper);
	}
	@keyframes quick-chip-shake {
		10%,
		90% {
			transform: translateX(-2px);
		}
		20%,
		80% {
			transform: translateX(4px);
		}
		30%,
		50%,
		70% {
			transform: translateX(-6px);
		}
		40%,
		60% {
			transform: translateX(6px);
		}
	}
	.quick__works {
		text-align: center;
	}
	.quick__reason-dot {
		width: 0.375rem;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
	}
	.quick__reason:not(.quick__reason--ok) .quick__reason-mark:has(.quick__reason-dot) {
		background: var(--rt-wash);
	}
	.quick__row-name {
		font-size: 1.25rem;
		line-height: 1.75rem;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.quick__row-value {
		font-size: 1.25rem;
		line-height: 1.75rem;
		font-weight: 600;
		color: var(--rt-ink);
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
		padding: 0 0 var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-align: center;
	}
	.quick__pad > :not(.quick__chips) {
		margin: 0 var(--rt-space-6);
	}
	.quick__pad > :first-child:not(.quick__chips) {
		margin-top: var(--rt-space-6);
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
		line-height: 1.2;
		font-weight: 500;
		letter-spacing: -0.04em;
		padding: var(--rt-space-5) 0 var(--rt-space-2);
		display: flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		font-size: calc(var(--rt-display-size) * 1.5);
	}
	.quick__pad-value--empty {
		opacity: 0.4;
	}
	.quick__keys {
		display: grid;
		flex: 1;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-auto-rows: minmax(3.5rem, 1fr);
		gap: var(--rt-space-1);
	}
	.quick__key {
		min-height: 3.5rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			0 0.1875rem 0 color-mix(in srgb, var(--rt-ink) 14%, transparent);
		color: inherit;
		font: inherit;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 120ms ease-out,
			box-shadow 90ms ease-out,
			translate 90ms ease-out;
	}
	.quick__key:hover:not(:disabled) {
		background: color-mix(in srgb, var(--rt-ink) 10%, var(--rt-paper));
	}
	.quick__key:active:not(:disabled) {
		translate: 0 0.1875rem;
		background: color-mix(in srgb, var(--rt-ink) 16%, var(--rt-paper));
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.quick__key:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.quick__pad-actions {
		margin-top: auto;
		display: flex;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.quick__sub {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 500;
		color: var(--rt-ink);
	}
	.quick__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__sheet {
		box-sizing: border-box;
		width: min(30rem, 100% - 2rem);
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		overflow: auto;
		box-shadow: 0 1.5rem 4rem rgba(10, 10, 10, 0.25);
		font-variant-numeric: tabular-nums;
	}
	.quick__sheet[open] {
		animation: quick-sheet-in 360ms cubic-bezier(0.22, 1.1, 0.36, 1) both;
	}
	.quick__sheet::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 32%, transparent);
	}
	.quick__sheet--bad::backdrop {
		backdrop-filter: blur(10px);
	}
	.quick__sheet-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-7) var(--rt-space-6) var(--rt-space-6);
		text-align: center;
	}
	.quick__sheet-body h2 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.quick__sheet-lead {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.quick__sheet-badge {
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-up);
		color: var(--rt-paper);
	}
	.quick__sheet--bad .quick__sheet-badge {
		background: var(--rt-error);
	}
	.quick__sheet-figure {
		font-size: calc(var(--rt-display-size) * 1.5);
		line-height: calc(var(--rt-display-line) * 1.3);
		font-weight: 500;
		letter-spacing: -0.035em;
		color: var(--rt-up);
	}
	.quick__sheet--bad .quick__sheet-figure {
		color: var(--rt-ink);
	}
	.quick__reasons {
		align-self: stretch;
		list-style: none;
		margin: var(--rt-space-3) 0 0;
		padding: 0;
		text-align: left;
	}
	.quick__reason {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-top: 1px solid var(--rt-line);
	}
	.quick__reason-mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-error) 14%, transparent);
		color: var(--rt-error);
	}
	.quick__reason--ok .quick__reason-mark {
		background: color-mix(in srgb, var(--rt-up) 14%, transparent);
		color: var(--rt-up);
	}
	.quick__reason-text {
		display: flex;
		flex-direction: column;
	}
	.quick__compare {
		align-self: stretch;
		margin-top: var(--rt-space-3);
		text-align: left;
	}
	.quick__compare-row {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--rt-space-3);
		align-items: center;
		min-height: 2.75rem;
		border-top: 1px solid var(--rt-line);
		font-weight: 600;
	}
	.quick__compare-row > :nth-child(n + 2) {
		text-align: right;
	}
	.quick__compare-row > :nth-child(2) {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.quick__compare-row--head {
		min-height: 2rem;
		border-top: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.quick__compare-row--result {
		font-size: var(--rt-body-size);
	}
	.quick__compare-new {
		color: var(--rt-up);
	}
	.quick__sheet--bad .quick__compare-new {
		color: var(--rt-ink);
	}
	.quick__sheet-actions {
		align-self: stretch;
		display: flex;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-3);
	}
	.quick__sheet-actions :global(.rt-button) {
		flex: 1;
	}
	@media (max-width: 40rem) {
		.quick__sheet {
			width: 100%;
			max-height: 92dvh;
			margin: auto 0 0;
			border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		}
		.quick__sheet[open] {
			animation-name: quick-sheet-up;
		}
		.quick__sheet-actions {
			flex-direction: column-reverse;
		}
	}
	@keyframes quick-sheet-in {
		from {
			opacity: 0;
			transform: translateY(1rem) scale(0.96);
		}
	}
	@keyframes quick-sheet-up {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes quick-blink {
		50% {
			opacity: 0;
		}
	}
	@keyframes quick-pulse {
		50% {
			opacity: 0.3;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.quick__chip--shake,
		.quick__sheet[open],
		.quick__caret,
		.quick__editing::before {
			animation: none;
		}
		.quick__key,
		.quick__chip,
		.quick__row {
			transition: none;
		}
	}
	.quick__tabs {
		overflow-x: auto;
		scrollbar-width: none;
		padding-bottom: var(--rt-space-4);
	}
	.quick__tabs::-webkit-scrollbar {
		display: none;
	}</style>

<script>
	import Field from '#lib/components/Field/Field.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { untrack } from 'svelte';
	import DealPrompt from './DealPrompt.svelte';
	import { loanFor } from '#lib/calculators/loan.js';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';

	let { calculator, values = $bindable({}), onrun, live = false } = $props();

	let focusKey = $state('');

	const loanNow = $derived(loanFor(calculator, values));
	const guessText = (s) => {
		const v = Math.round(s.guess(values));
		return v > 0 ? `${s.prefix ?? ''}${v.toLocaleString('en-US')}` : '';
	};

	const pretty = (s, v) => {
		const clean = cleanNumber(v ?? '');
		if (!clean || /zip/i.test(s.key)) return clean;
		const [whole, part] = clean.split('.');
		return Number(whole || 0).toLocaleString('en-US') + (part === undefined ? '' : `.${part}`);
	};

	const example = (s) =>
		`e.g. ${s.prefix ?? ''}${s.placeholder}${(s.suffix ?? '').startsWith('%') ? '%' : ''}`;

	const hintFor = (group) => group.steps.find((s) => s.key === focusKey)?.hint ?? group.hint;

	// The last box's hint stays up after you leave it. Clearing it on blur moved the form up
	// mid-click, so pressing Run straight from a box missed the button.
	function tidy(s) {
		if (s.options || draft[s.key] == null) return;
		const next = pretty(s, draft[s.key]);
		if (next !== draft[s.key]) draft = { ...draft, [s.key]: next };
	}

	const summary = $derived(live ? calculator.run(values) : null);

	const SHORT = {
		'Down payment to the seller': 'Down to the seller',
		'Extra rent from the bedroom': 'Bedroom rent',
		'Cost to add the bedroom': 'Bedroom cost',
		'Cost to build the ADU': 'ADU cost',
		'Rent from the other units': 'Other units’ rent',
		'Short-term expenses': 'Short-term costs',
		'Long-term expenses': 'Long-term costs',
		'Furnishing for short-term': 'Furnishing',
		'Rent after improvements': 'Rent after fixes',
		'Expenses after improvements': 'Costs after fixes',
		'Rent from every unit': 'Total rent',
		'Monthly debt payments': 'Debt payments',
		'Cash for a down payment': 'Down payment cash',
		'Refinance loan-to-value': 'Refi loan-to-value',
		'Operating expenses': 'Operating costs',
		'Homeowners insurance': 'Insurance',
		'Heating and cooling': 'Heat and AC',
		'Interest and short-term gains': 'Interest, other gains',
		'Real estate professional': 'Real estate pro',
		'Federal tax already paid': 'Tax already paid',
		'State and property taxes': 'State, property tax'
	};
	const name = (s) => SHORT[s.label] ?? s.label;

	const unit = (s) => {
		const raw = s.suffix ?? '';
		const suffix = raw.startsWith('%') ? '%' : /^\/\w+$/.test(raw) ? raw : '';
		const mark = `${s.prefix ?? ''}${suffix}`.trim();
		return mark ? ` (${mark})` : '';
	};

	const groups = $derived.by(() => {
		const byKey = new Map(calculator.steps.map((s) => [s.key, s]));
		const used = new Set();
		const list = [];
		for (const f of calculator.fields ?? []) {
			const steps = f.keys.map((k) => byKey.get(k)).filter((s) => s && !used.has(s.key));
			steps.forEach((s) => used.add(s.key));
			if (steps.length) list.push({ label: f.label, hint: f.hint, steps });
		}
		const rest = calculator.steps.filter((s) => !used.has(s.key));
		if (rest.length) list.push({ label: list.length ? 'More' : 'Your numbers', steps: rest });
		return list;
	});

	let draft = $state({});

	$effect.pre(() => {
		const v = values;
		const steps = calculator.steps;
		untrack(() => {
			const next = { ...draft };
			let changed = false;
			for (const s of steps) {
				const key = s.key;
				const now = v[key] == null ? '' : String(v[key]);
				if (next[key] == null || cleanNumber(next[key]) !== now) {
					next[key] = s.options ? now : pretty(s, now);
					changed = true;
				}
			}
			if (changed) draft = next;
		});
	});

	$effect(() => {
		const d = { ...draft };
		untrack(() => {
			const patch = {};
			for (const s of calculator.steps) {
				if (s.options || d[s.key] == null) continue;
				const clean = cleanNumber(d[s.key]);
				if (clean !== (values[s.key] == null ? '' : String(values[s.key]))) patch[s.key] = clean;
			}
			if (Object.keys(patch).length) values = { ...values, ...patch };
		});
	});

	const missing = $derived(
		calculator.steps.filter((s) => !s.canSkip && (values[s.key] === '' || values[s.key] == null))
	);
</script>

<form
	class="all"
	class:all--live={live}
	aria-label={live ? 'Change your numbers' : 'All the questions at once'}
	onsubmit={(e) => {
		e.preventDefault();
		if (!live && !missing.length) onrun?.();
	}}
>
	<p class="all__lead">
		{live
			? 'Change any number and the receipt updates.'
			: 'Fill in what you know. Any box you leave blank, we’ll estimate.'}
	</p>
	<div class="all__panel">
		{#each groups as group, g (group.label)}
			<fieldset class="all__row">
				<legend><span>{g + 1}</span>{group.label}</legend>
				<div class="all__fields">
					{#each group.steps as s, i (s.key)}
						<div class="all__field" onfocusin={() => (focusKey = s.key)} onfocusout={() => tidy(s)}>
							{#if s.options}
								<Field
									label={name(s)}
									options={s.options.map((o) => ({ value: String(o.value), label: o.label }))}
									index={g * 3 + i}
									bind:value={
										() => String(values[s.key] ?? ''),
										(next) => (values = { ...values, [s.key]: next })
									}
								/>
							{:else if draft[s.key] != null}
								<Field
									label="{name(s)}{unit(s)}"
									placeholder={s.guess ? guessText(s) : s.placeholder}
									hint={s.guess ? 'We work it out for you' : s.placeholder ? example(s) : ''}
									index={g * 3 + i}
									bind:value={draft[s.key]}
								/>
							{/if}
						</div>
					{/each}
					{#if hintFor(group)}
						<p class="all__hint" aria-live="polite">
							<Icon name="info" size={18} /><span>{hintFor(group)}</span>
						</p>
					{/if}
					{#if loanNow && group.steps.some((s) => s.key === 'loanClosing')}
						<p class="all__payment">
							<span
								>Monthly payment{loanNow.interestOnly
									? ' · interest only'
									: loanNow.pmi > 0
										? ` · includes ${formatValue(loanNow.pmi, 'money')} PMI`
										: ''}</span
							>
							<b>{formatValue(loanNow.payment + (loanNow.pmi || 0), 'money')}/mo</b>
						</p>
						<DealPrompt
							icon={loanOfficer.icon}
							title="Want to speak with a licensed loan officer?"
							note={loanOfficer.note}
							label={loanOfficer.label}
							href={loanOfficer.href}
							target="_blank"
							rel="noopener sponsored"
						/>
					{/if}
				</div>
			</fieldset>
		{/each}
	</div>
	<div class="all__foot">
		{#if live && summary}
			<p class="all__result">
				{summary.label}
				<b>{formatValue(summary.value, summary.format)}{summary.per ?? ''}</b>
			</p>
		{:else}
			{#if missing.length}
				<p>Still needed: {missing.map(name).join(', ')}.</p>
			{/if}
			<Button variant="primary" type="submit" disabled={missing.length > 0}>Run my numbers</Button>
		{/if}
	</div>
</form>

<style>
	.all {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.5rem;
		border-radius: 1.75rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.all__panel {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 1rem;
		border-radius: 1.25rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.all__lead {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.all__field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}
	.all__foot .all__result {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		width: 100%;
		margin: 0;
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.all__foot .all__result b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.all__row {
		display: grid;
		grid-template-columns: 9rem minmax(0, 1fr);
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.all__row legend {
		float: left;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0;
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.all__row legend span {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
	}
	.all__fields {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: start;
		gap: 0.75rem;
	}
	.all__hint {
		grid-column: span 2;
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.all__payment {
		grid-column: 1 / -1;
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		margin: 0;
		padding: var(--rt-space-3) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.all__fields > :global(.deal-prompt) {
		grid-column: 1 / -1;
	}
	.all__hint :global(svg) {
		flex: none;
		margin-top: 0.125rem;
	}
	.all__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 0.75rem;
		padding-top: 0.5rem;
	}
	.all__foot p {
		flex: 1;
		min-width: 12rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	@media (max-width: 1023px) {
		.all__row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}
	}
	@media (max-width: 767px) {
		.all {
			padding: 1rem;
		}
		.all__fields {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.all__foot :global(.rt-button) {
			width: 100%;
		}
	}
	@media (max-width: 479px) {
		.all__fields {
			grid-template-columns: minmax(0, 1fr);
		}
		.all__hint {
			grid-column: auto;
		}
	}
</style>

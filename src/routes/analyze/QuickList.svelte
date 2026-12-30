<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import {
		PERIODS,
		fromTyped,
		keptBoxes,
		periodOf,
		toMonth,
		toYear,
		yearText
	} from '#lib/calculators/yearly.js';
	import { MORTGAGE_TERMS, cleanNumber, money } from '#lib/components/Calculator/cashFlow.js';
	import {
		inputId,
		pretty,
		sections,
		sideAmount,
		stepLabel,
		stepOf,
		stepped,
		subline,
		suggested,
		valueOf
	} from '#lib/calculators/quickList.js';

	let {
		fields,
		groups = [],
		loan = null,
		results,
		expenseKeys = [],
		per = $bindable('month'),
		boxPer = $bindable({}),
		values = $bindable(),
		address = $bindable('')
	} = $props();

	let focusKey = $state('');

	const hasTerm = $derived(fields.some((f) => f.key === 'term'));
	const shownSections = $derived(sections(fields, groups, !!loan));
	const terms = MORTGAGE_TERMS.map((years) => ({ value: String(years), label: `${years} yrs` }));

	const set = (key, value) => (values = { ...values, [key]: value });
	const dollars = (f, value) => {
		const text = pretty(f, value);
		return text && f.prefix === '$' ? `$${text}` : text;
	};
	let yearTyped = $state({ key: '', text: '', month: '' });
	const isExpense = (f) => expenseKeys.includes(f.key);
	const perOf = (f) => periodOf(boxPer, f.key, per);
	const isYearly = (f) => isExpense(f) && perOf(f) === 'year';
	const textOf = (f) =>
		isYearly(f) ? yearText(yearTyped, f.key, values[f.key]) : String(values[f.key] ?? '');
	const shown = (f) => (f.key === focusKey ? textOf(f) : dollars(f, textOf(f)));
	const hinted = (f) => {
		const text = suggested(f, values);
		return dollars(f, isYearly(f) ? toYear(text) : text);
	};
	function type(f, text) {
		const next = cleanNumber(text);
		if (isExpense(f)) boxPer = { ...boxPer, [f.key]: perOf(f) };
		if (!isYearly(f)) return set(f.key, next);
		yearTyped = { key: f.key, text: next, month: toMonth(next) };
		set(f.key, yearTyped.month);
	}
	function flip(f) {
		const text = textOf(f);
		const next = isYearly(f) ? 'month' : 'year';
		boxPer = { ...boxPer, [f.key]: next };
		if (text === '') return;
		const month = fromTyped(text, next);
		if (next === 'year') yearTyped = { key: f.key, text, month };
		set(f.key, month);
	}
	function step(f, sign) {
		if (!isYearly(f)) return type(f, stepped(f, values, sign));
		const year = Number(toYear(valueOf(f, values)));
		type(f, String(Math.max(0, year + sign * stepOf(f))));
	}
	const under = (f) =>
		isYearly(f) && valueOf(f, values) > 0 ? `${money(valueOf(f, values))}/mo` : subline(f, values);
	const unit = (f) => ((f.suffix ?? '').trim().startsWith('%') ? '%' : '');
</script>

{#snippet mortgage()}
	<li class="list__row list__row--mortgage">
		<span class="list__name"
			>{loan.interestOnly ? 'Loan payment' : 'Mortgage'}<small>{money(loan.amount)}</small></span
		>
		{#if hasTerm}
			<span class="list__term">
				<Field
					id={inputId('term')}
					options={terms}
					bind:value={() => String(values.term || 30), (next) => set('term', next)}
				/>
			</span>
		{/if}
		<b class="list__payment" class:list__payment--alone={!hasTerm}>{money(loan.payment)}</b>
		<span class="list__side">{loan.interestOnly ? 'Interest' : 'P&I'}</span>
	</li>
{/snippet}

<section class="list" aria-label="Your numbers">
	<ul class="list__rows">
		<li class="list__row list__row--address">
			<label class="list__name" for={inputId('address')}>Address</label>
			<span class="list__address">
				<Field
					id={inputId('address')}
					inputmode="text"
					placeholder="123 Main St, Cleveland, OH 44102"
					bind:value={address}
				/>
			</span>
		</li>
		{#each shownSections as section, s (section.title)}
			{#if s > 0 && section.title}<li class="list__title"><h3>{section.title}</h3></li>{/if}
			{#if loan && section.mortgageAfter === ''}{@render mortgage()}{/if}
			{#each section.rows as f (f.key)}
				{@const by = stepOf(f)}
				{@const note = under(f)}
				{#if f.key === expenseKeys[0]}
					<li class="list__title list__title--per">
						<h3>Expenses</h3>
						<SegmentedControl
							size="small"
							label="Expenses per"
							options={PERIODS}
							active={per}
							onchange={(next) => {
								boxPer = keptBoxes(boxPer, values);
								per = next;
							}}
						/>
					</li>
				{/if}
				<li
					class="list__row"
					onfocusin={(event) => {
						if (event.target.id === inputId(f.key)) focusKey = f.key;
					}}
					onfocusout={() => (focusKey = '')}
				>
					<div class="list__name" class:list__name--per={isExpense(f)}>
						<label for={inputId(f.key)}
							>{f.name}{#if note}<small>{note}</small>{/if}</label
						>
						{#if isExpense(f)}
							<span class="list__per">
								<Button
									variant="ghost"
									size="small"
									aria-label="{f.name} is {perOf(f) === 'year'
										? 'yearly. Make it monthly'
										: 'monthly. Make it yearly'}"
									onclick={() => flip(f)}>/{perOf(f) === 'year' ? 'yr' : 'mo'}</Button
								>
							</span>
						{/if}
					</div>
					{#if by}
						<span class="list__step list__step--less">
							<Button
								variant="tint"
								size="small"
								aria-label="{f.name} {stepLabel(f, -1)}"
								onclick={() => step(f, -1)}>{stepLabel(f, -1)}</Button
							>
						</span>
					{/if}
					<span class="list__box" class:list__box--wide={f.options}>
						{#if f.options}
							<Field
								id={inputId(f.key)}
								options={f.options}
								bind:value={
									() => String(values[f.key] || f.fallback || ''), (next) => set(f.key, next)
								}
							/>
						{:else}
							<Field
								id={inputId(f.key)}
								suffix={unit(f)}
								placeholder={hinted(f)}
								bind:value={() => shown(f), (next) => type(f, next)}
							/>
						{/if}
					</span>
					{#if by}
						<span class="list__step">
							<Button
								variant="tint"
								size="small"
								aria-label="{f.name} {stepLabel(f, 1)}"
								onclick={() => step(f, 1)}>{stepLabel(f, 1)}</Button
							>
						</span>
					{:else if !f.options}
						<span class="list__side">{sideAmount(f, fields, values)}</span>
					{/if}
				</li>
				{#if loan && section.mortgageAfter === f.key}{@render mortgage()}{/if}
			{/each}
		{/each}
	</ul>

	<div class="list__results" aria-live="polite">
		{@render results?.()}
	</div>
</section>

<style>
	.list {
		min-width: 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		box-shadow: var(--rt-shadow-raise);
	}
	.list__results {
		position: sticky;
		bottom: 0;
		z-index: calc(var(--rt-z-raised) + 4);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		border-top: 1px solid var(--rt-line);
		background: var(--rt-paper);
	}
	.list__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: var(--rt-space-4);
		list-style: none;
	}
	.list__title {
		padding-top: var(--rt-space-3);
	}
	.list__title--per {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.list__title h3 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.list__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 3.5rem 8rem 3.5rem;
		align-items: center;
		column-gap: var(--rt-space-2);
		min-height: 3rem;
	}
	.list__row--address {
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--rt-space-4);
	}
	.list__name {
		grid-column: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		overflow-wrap: anywhere;
	}
	.list__name label {
		display: flex;
		flex-direction: column;
	}
	.list__name--per {
		flex-flow: row wrap;
		align-items: flex-start;
		column-gap: var(--rt-space-2);
	}
	.list__per :global(.rt-button) {
		height: var(--rt-body-line);
		min-width: 0;
		padding-inline: 0;
		color: var(--rt-blue-text);
	}
	.list__name small {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.list__step {
		grid-column: 4;
		display: flex;
		justify-content: flex-start;
	}
	.list__step--less {
		grid-column: 2;
		justify-content: flex-end;
	}
	.list__step :global(.rt-button) {
		width: 100%;
		height: 2.75rem;
		min-width: 0;
		padding-inline: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.list__row--mortgage > * {
		grid-row: 1;
	}
	.list__box {
		grid-column: 3;
	}
	.list__box--wide {
		grid-column: 2 / -1;
	}
	.list__term {
		grid-column: 2 / 4;
		width: 7.5rem;
		margin-left: calc(-1 * var(--rt-space-5));
	}
	.list__payment {
		grid-column: 3;
		justify-self: end;
		padding-right: var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.list__side {
		grid-column: 4;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.list :global(.rt-field__box) {
		justify-content: center;
	}
	@media (max-width: 479px) {
		.list__rows {
			padding-inline: var(--rt-space-3);
		}
		.list__row {
			grid-template-columns: minmax(0, 1fr) 3rem 6.5rem 3rem;
			column-gap: var(--rt-space-1);
		}
		.list__row--address {
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--rt-space-3);
		}
		.list__term {
			width: 6.75rem;
			margin-left: calc(-1 * var(--rt-space-4));
		}
		.list__payment {
			padding-right: var(--rt-space-2);
		}
		.list__rows :global(.rt-field__box) {
			padding-inline: var(--rt-space-2);
		}
	}
	.list__rows :global(:is(input, select, button)) {
		scroll-margin-block: calc(var(--quick-header-bottom, 0px) + var(--rt-space-8))
			calc(var(--rt-space-8) * 3);
	}
	.list__box:not(.list__box--wide) :global(input) {
		text-align: right;
	}
</style>

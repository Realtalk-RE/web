<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import { MORTGAGE_TERMS, cleanNumber, money } from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		inputId,
		pretty,
		sections,
		sideAmount,
		stepLabel,
		stepOf,
		stepped,
		subline,
		suggested
	} from '#lib/calculators/quickList.js';

	let {
		fields,
		groups = [],
		loan = null,
		stats = [],
		summary = null,
		ratios = [],
		missing = [],
		values = $bindable(),
		address = $bindable('')
	} = $props();

	let focusKey = $state('');

	const hasTerm = $derived(fields.some((f) => f.key === 'term'));
	const shownSections = $derived(sections(fields, groups, !!loan));
	const terms = MORTGAGE_TERMS.map((years) => ({ value: String(years), label: `${years} yrs` }));

	const widest = $derived(
		Math.max(0, ...(summary?.rows ?? []).filter((row) => !row.display).map((row) => row.amount))
	);
	const plain = (label) => label.toLowerCase().replace(/[^a-z]/g, '');
	const extras = $derived(
		ratios.filter((row) => !stats.some((stat) => plain(stat.label).startsWith(plain(row.label))))
	);

	export const reveal = (key) => document.getElementById(inputId(key))?.focus();

	const set = (key, value) => (values = { ...values, [key]: value });
	const dollars = (f, value) => {
		const text = pretty(f, value);
		return text && f.prefix === '$' ? `$${text}` : text;
	};
	const shown = (f) =>
		f.key === focusKey ? String(values[f.key] ?? '') : dollars(f, values[f.key]);
	const unit = (f) => ((f.suffix ?? '').trim().startsWith('%') ? '%' : '');
	const costText = (row) =>
		row.display ?? `${row.lead || !(row.amount > 0) ? '' : '−'}${formatValue(row.amount, 'money')}`;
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
	<div class="list__head" aria-live="polite">
		{#each stats as stat (stat.label)}
			<p class="list__stat" class:list__stat--small={stat.small}>
				<b>{stat.value}</b>
				<span>{stat.label}</span>
			</p>
		{/each}
	</div>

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
				{@const under = subline(f, fields, values)}
				<li
					class="list__row"
					onfocusin={(event) => {
						if (event.target.id === inputId(f.key)) focusKey = f.key;
					}}
					onfocusout={() => (focusKey = '')}
				>
					<label class="list__name" for={inputId(f.key)}
						>{f.name}{#if under}<small>{under}</small>{/if}</label
					>
					{#if by}
						<span class="list__step list__step--less">
							<Button
								variant="ghost"
								size="small"
								aria-label="{f.name} {stepLabel(f, -1)}"
								onclick={() => set(f.key, stepped(f, values, -1))}>{stepLabel(f, -1)}</Button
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
								placeholder={dollars(f, suggested(f, values))}
								bind:value={() => shown(f), (next) => set(f.key, cleanNumber(next))}
							/>
						{/if}
					</span>
					{#if by}
						<span class="list__step">
							<Button
								variant="ghost"
								size="small"
								aria-label="{f.name} {stepLabel(f, 1)}"
								onclick={() => set(f.key, stepped(f, values, 1))}>{stepLabel(f, 1)}</Button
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

	{#if summary}
		<dl class="list__result">
			<div class="list__sum">
				<dt>{summary.label}</dt>
				<dd>
					<b class:list__up={summary.up} class:list__down={!summary.up}
						>{formatValue(summary.value, summary.format)}{summary.per ?? ''}</b
					>
				</dd>
			</div>
			{#each summary.rows as row (row.label)}
				<div class="list__cost">
					<dt>{row.label}</dt>
					<dd>
						<span class="list__track" aria-hidden="true">
							{#if !row.display && row.amount > 0}
								<span
									class="list__fill"
									class:list__fill--in={row.lead}
									style:width="{(row.amount / widest) * 100}%"
								></span>
							{/if}
						</span>
						{costText(row)}
					</dd>
				</div>
			{/each}
			{#each extras as row (row.label)}
				<div class="list__cost">
					<dt>{row.label}</dt>
					<dd><span aria-hidden="true"></span>{formatValue(row.value, row.format)}</dd>
				</div>
			{/each}
		</dl>
	{:else}
		<p class="list__wait">Add {missing.join(', ')} to see the result.</p>
	{/if}
</section>

<style>
	.list {
		min-width: 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.list__head {
		position: sticky;
		top: var(--quick-header-bottom, 0px);
		z-index: calc(var(--rt-z-raised) + 4);
		display: grid;
		grid-template-columns: repeat(2, minmax(min-content, 1fr));
		gap: var(--rt-space-2) var(--rt-space-4);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24) var(--rt-radius-squircle-24) 0 0;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.list__stat {
		display: flex;
		flex-direction: column;
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.list__stat b {
		white-space: nowrap;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
	}
	.list__stat--small {
		display: block;
	}
	.list__stat--small b {
		font-size: inherit;
		line-height: inherit;
		letter-spacing: inherit;
	}
	.list__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: var(--rt-space-4);
		list-style: none;
	}
	.list__result {
		display: grid;
		gap: var(--rt-space-2);
		margin: 0;
		padding: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.list__sum {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-4);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-weight-semibold);
	}
	.list__wait {
		margin: 0;
		padding: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
		color: var(--rt-ink-2);
	}
	.list__cost {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		align-items: center;
		gap: var(--rt-space-3);
	}
	.list__cost dt {
		color: var(--rt-ink-2);
	}
	.list__cost dd {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 5rem;
		align-items: center;
		text-align: right;
		white-space: nowrap;
	}
	.list__fill {
		display: block;
		height: var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
	}
	.list__fill--in {
		background: var(--rt-up);
	}
	.list__result dd {
		margin: 0;
	}
	.list__up {
		color: var(--rt-up);
	}
	.list__down {
		color: var(--rt-error);
	}
	.list__title {
		padding-top: var(--rt-space-3);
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
		min-width: 0;
		padding-inline: 0;
		color: var(--rt-blue-text);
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
		scroll-margin-block: calc(var(--quick-header-bottom, 0px) + var(--rt-space-8) * 3)
			var(--rt-space-8);
	}
	.list__box:not(.list__box--wide) :global(input) {
		text-align: right;
	}
</style>

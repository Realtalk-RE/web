<script>
	import Button from '#lib/components/Button/Button.svelte';
	import SheetCell from '#lib/components/SheetCell/SheetCell.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		cells,
		inputId,
		pretty,
		sections,
		stepLabel,
		stepOf,
		stepped,
		suggested,
		totals
	} from '#lib/calculators/quickList.js';

	let {
		fields,
		groups = [],
		loan = null,
		stats = [],
		name = '',
		pitch = '',
		summary = null,
		ratios = [],
		missing = [],
		values = $bindable(),
		address = $bindable('')
	} = $props();

	const COLUMNS = {
		monthly: ['Monthly', 'Yearly'],
		once: ['Amount', '% of price'],
		plain: []
	};
	const ABOUT = {
		'The loan': 'What you borrow and the cash you bring to closing.',
		Income: 'What it brings in each month.',
		Expenses: 'Bills you pay each month, before the loan.',
		'Set aside': 'A share of the income saved for empty months and repairs.',
		'The house': 'Used for rent ideas. The result doesn’t wait for these.'
	};

	let focusKey = $state('');
	let activeKey = $state('');
	let sheet = $state();

	const shownSections = $derived(sections(fields, groups));
	const active = $derived(
		fields.find((f) => f.key === activeKey) ??
			fields.find((f) => f.name === missing[0]) ??
			fields.find((f) => f.key === 'price') ??
			fields[0]
	);

	const set = (key, value) => (values = { ...values, [key]: value });
	const about = (title) =>
		ABOUT[title] ?? groups.find((g) => g.label === title)?.help ?? noteOf(title);
	const noteOf = (title) => groups.find((g) => g.label === title)?.note ?? '';
	const dollars = (f, value) => {
		const text = pretty(f, value);
		return text && f.prefix === '$' ? `$${text}` : text;
	};
	const shown = (f) =>
		f.key === focusKey ? String(values[f.key] ?? '') : dollars(f, values[f.key]);
	const unit = (f) => ((f.suffix ?? '').trim().startsWith('%') ? '%' : '');
	const costText = (row) =>
		row.display ?? `${row.lead || !(row.amount > 0) ? '' : '−'}${formatValue(row.amount, 'money')}`;

	function move(event) {
		const back = event.key === 'ArrowUp' || (event.key === 'Enter' && event.shiftKey);
		const on = event.key === 'ArrowDown' || (event.key === 'Enter' && !event.shiftKey);
		if ((!back && !on) || event.currentTarget.tagName === 'SELECT' || event.isComposing) return;
		event.preventDefault();
		const all = [...sheet.querySelectorAll('.rt-sheet-cell :is(input, select)')];
		const next = all[all.indexOf(event.currentTarget) + (back ? -1 : 1)];
		if (next) next.focus();
		else if (on) event.currentTarget.blur();
	}
</script>

<section class="list" aria-label="Your numbers" bind:this={sheet}>
	<div class="list__head">
		<dl class="list__stats" aria-live="polite">
			{#each stats as stat (stat.label)}
				<div class="list__stat">
					<dt>{stat.label}</dt>
					<dd class:list__up={stat.tone === 'up'} class:list__down={stat.tone === 'down'}>
						{stat.value}
					</dd>
				</div>
			{/each}
		</dl>
		<div class="list__bar">
			<p class="list__hint"><b>{active.name}</b> <span>{active.hint}</span></p>
			{#if stepOf(active)}
				<div class="list__steps">
					{#each [-1, 1] as sign (sign)}
						<Button
							variant="outline"
							size="small"
							aria-label="{active.name} {stepLabel(active, sign)}"
							onmousedown={(event) => event.preventDefault()}
							onclick={() => set(active.key, stepped(active, values, sign))}
							>{stepLabel(active, sign)}</Button
						>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div class="list__group">
		<div class="list__title">
			<h3>{name}</h3>
			<p>{pitch}</p>
		</div>
		<div class="list__box">
			<div class="list__address">
				<label for={inputId('address')}>Address</label>
				<SheetCell
					id={inputId('address')}
					align="start"
					inputmode="text"
					placeholder="123 Main St, Cleveland, OH 44102"
					value={address}
					oninput={(text) => (address = text)}
					onkeydown={move}
				/>
			</div>
		</div>
		<p class="list__key">
			<span><b class="list__mine">Blue</b> is what you typed</span>
			<span>Gray is our estimate until you type over it</span>
		</p>
	</div>

	{#each shownSections as section (section.title)}
		{@const columns = COLUMNS[section.kind]}
		<div class="list__group">
			<div class="list__title">
				<h3 id="list-{section.title}">{section.title}</h3>
				<p>{about(section.title)}</p>
			</div>
			<div class="list__box">
				<table aria-label={section.title}>
					<thead>
						<tr>
							<th scope="col">Item</th>
							<th scope="col" class="list__input">Input</th>
							{#each columns as column, c (column)}
								<th scope="col" class="list__number" class:list__extra={c === 1}>{column}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each section.rows as f (f.key)}
							<tr class:list__row--on={f.key === focusKey}>
								<th scope="row"><label for={inputId(f.key)}>{f.name}</label></th>
								<td class="list__input">
									<SheetCell
										id={inputId(f.key)}
										options={f.options}
										suffix={unit(f)}
										placeholder={dollars(f, suggested(f, values))}
										value={f.options ? String(values[f.key] || f.fallback || '') : shown(f)}
										oninput={(text) => set(f.key, f.options ? text : cleanNumber(text))}
										onfocus={() => (focusKey = activeKey = f.key)}
										onblur={() => (focusKey = '')}
										onkeydown={move}
									/>
								</td>
								{#if columns.length}
									{#each cells(section.kind, f, fields, values) as cell, c (c)}
										<td class="list__number" class:list__extra={c === 1}>{cell}</td>
									{/each}
								{/if}
							</tr>
						{/each}
					</tbody>
					{#if columns.length}
						<tfoot>
							{#each totals(section, fields, values, loan) as total (total.label)}
								<tr>
									<th scope="row" colspan="2">{total.label}</th>
									{#each total.cells as cell, c (c)}
										<td class="list__number" class:list__extra={c === 1}>{cell}</td>
									{/each}
								</tr>
							{/each}
						</tfoot>
					{/if}
				</table>
			</div>
		</div>
	{/each}

	<div class="list__group list__group--result">
		<div class="list__title">
			<h3>The result</h3>
			<p>{summary?.note ?? `Add ${missing.join(', ')} to see it.`}</p>
		</div>
		{#if summary}
			<dl class="list__result">
				{#each summary.rows as row (row.label)}
					<div>
						<dt>{row.label}</dt>
						<dd>{costText(row)}</dd>
					</div>
				{/each}
				<div class="list__sum">
					<dt>{summary.label}</dt>
					<dd class:list__up={summary.up} class:list__down={!summary.up}>
						{formatValue(summary.value, summary.format)}{summary.per ?? ''}
					</dd>
				</div>
				{#each ratios as row (row.label)}
					<div>
						<dt>{row.label}</dt>
						<dd>{formatValue(row.value, row.format)}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>
</section>

<style>
	.list {
		min-width: 0;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.list :is(p, h3, dl, dd) {
		margin: 0;
	}
	.list h3 {
		font-size: inherit;
		line-height: inherit;
		letter-spacing: inherit;
		font-weight: var(--rt-weight-semibold);
	}
	.list__head {
		position: sticky;
		top: var(--quick-header-bottom, 0px);
		z-index: calc(var(--rt-z-raised) + 4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-space-2);
		background: var(--rt-paper);
	}
	.list__stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
	}
	.list__stat {
		padding: var(--rt-space-2) var(--rt-space-3);
	}
	.list__stat + .list__stat {
		border-left: 1px solid var(--rt-line);
	}
	.list__stat dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.list__stat dd {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-weight-semibold);
	}
	.list .list__up {
		color: var(--rt-up);
	}
	.list .list__down {
		color: var(--rt-error);
	}
	.list__bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		min-height: 3rem;
		padding-inline: var(--rt-space-3);
		border-top: 1px solid var(--rt-line);
		border-radius: 0 0 var(--rt-space-2) var(--rt-space-2);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.list__hint {
		flex: 1;
		min-width: 0;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		color: var(--rt-ink-2);
	}
	.list__hint b {
		color: var(--rt-ink);
	}
	.list__steps {
		flex: none;
		display: flex;
		gap: var(--rt-space-1);
	}
	.list__group {
		padding-block: var(--rt-space-4);
	}
	.list__group + .list__group {
		border-top: 1px dotted var(--rt-line);
	}
	.list__title {
		padding-bottom: var(--rt-space-2);
	}
	.list__title p,
	.list__key {
		color: var(--rt-ink-2);
	}
	.list__box {
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-space-2);
		background: var(--rt-paper);
		overflow: hidden;
	}
	.list__address {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
	}
	.list__address label {
		padding-inline: var(--rt-space-3);
	}
	.list__key {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-4);
		padding-top: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.list__mine {
		color: var(--rt-blue-text);
	}
	table {
		width: 100%;
		height: 1px;
		border-collapse: collapse;
		table-layout: fixed;
	}
	th,
	td {
		height: 2.25rem;
		padding: 0 var(--rt-space-3);
		text-align: left;
		font-weight: var(--rt-weight-regular);
	}
	thead th {
		height: 2rem;
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	tbody tr,
	tfoot tr {
		border-top: 1px solid var(--rt-line);
	}
	tbody label {
		display: block;
		overflow-wrap: anywhere;
	}
	.list__row--on th {
		font-weight: var(--rt-weight-semibold);
	}
	.list__input {
		width: 9.5rem;
		text-align: right;
	}
	td.list__input {
		padding: 0;
		border-inline: 1px solid var(--rt-line);
	}
	.list__number {
		width: 7rem;
		text-align: right;
		white-space: nowrap;
	}
	tbody .list__extra {
		color: var(--rt-ink-2);
	}
	tfoot tr {
		background: var(--rt-wash);
	}
	tfoot :is(th, td) {
		font-weight: var(--rt-weight-semibold);
	}
	.list__result > div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding-block: var(--rt-space-1);
	}
	.list__result dt {
		color: var(--rt-ink-2);
	}
	.list__result dd {
		white-space: nowrap;
	}
	.list__result .list__sum {
		margin-block: var(--rt-space-2);
		padding-block: var(--rt-space-2);
		border-block: 1px dotted var(--rt-line);
		font-weight: var(--rt-weight-semibold);
	}
	.list__sum dt {
		color: inherit;
	}
	.list :global(:is(input, select)) {
		scroll-margin-block: calc(var(--quick-header-bottom, 0px) + var(--rt-space-8) * 3)
			var(--rt-space-8);
	}
	@media (min-width: 640px) {
		.list__group--result {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--rt-space-5);
		}
	}
	@media (max-width: 639px) {
		.list__stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.list__stat {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			column-gap: var(--rt-space-2);
			padding-block: var(--rt-space-1);
		}
		.list__stat:nth-child(odd) {
			border-left: 0;
		}
		.list__stat:nth-child(n + 3) {
			border-top: 1px solid var(--rt-line);
		}
		.list__stat dd {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.list__extra {
			display: none;
		}
		.list__input {
			width: 7.5rem;
		}
		.list__number {
			width: 6.25rem;
		}
	}
</style>

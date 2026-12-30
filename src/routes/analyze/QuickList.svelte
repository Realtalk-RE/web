<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { tick } from 'svelte';
	import SheetCell from '#lib/components/SheetCell/SheetCell.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		detail,
		headline,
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
		summary = null,
		ratios = [],
		missing = [],
		values = $bindable(),
		address = $bindable('')
	} = $props();

	const OPTIONAL = 'The house';

	let toggled = $state({});
	let focusKey = $state('');
	let sheet = $state();

	const shownSections = $derived(sections(fields, groups));
	const active = $derived(fields.find((f) => f.key === focusKey));
	const needed = (section) =>
		section.rows.some((f) => !f.optional && !f.guess && section.title !== OPTIONAL);
	const isOpen = (section) => toggled[section.title] ?? needed(section);
	const sums = (section) =>
		section.kind === 'once'
			? totals(section, fields, values, loan)
					.slice(0, -1)
					.filter((row) => row.cells[0] !== '–')
			: [];

	const widest = $derived(
		Math.max(0, ...(summary?.rows ?? []).filter((row) => !row.display).map((row) => row.amount))
	);
	const plain = (label) => label.toLowerCase().replace(/[^a-z]/g, '');
	const extras = $derived(
		ratios.filter((row) => !stats.some((stat) => plain(stat.label).startsWith(plain(row.label))))
	);

	export async function reveal(key) {
		const section = shownSections.find((s) => s.rows.some((f) => f.key === key));
		if (section) toggled = { ...toggled, [section.title]: true };
		await tick();
		document.getElementById(inputId(key))?.focus();
	}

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

	function move(event) {
		const back = event.key === 'ArrowUp' || (event.key === 'Enter' && event.shiftKey);
		const on = event.key === 'ArrowDown' || (event.key === 'Enter' && !event.shiftKey);
		if ((!back && !on) || event.currentTarget.tagName === 'SELECT' || event.isComposing) return;
		event.preventDefault();
		const all = [...sheet.querySelectorAll('.rt-sheet-cell :is(input, select)')].filter((cell) =>
			cell.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })
		);
		const next = all[all.indexOf(event.currentTarget) + (back ? -1 : 1)];
		if (next) next.focus();
		else if (on) event.currentTarget.blur();
	}
</script>

<section class="list" aria-label="Your numbers" bind:this={sheet}>
	<div class="list__help">
		{#if active}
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
		{/if}
	</div>

	<div class="list__place">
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

	{#each shownSections as section (section.title)}
		<details
			class="list__group"
			open={isOpen(section)}
			ontoggle={(event) => (toggled = { ...toggled, [section.title]: event.currentTarget.open })}
		>
			<summary class="list__toggle">
				<span class="list__chevron" aria-hidden="true"><Icon name="chevron-right" size={16} /></span
				>
				<h3 class="list__name">{section.title}</h3>
				<span class="list__total" class:list__total--quiet={section.title === OPTIONAL}
					>{headline(section, fields, values, loan) ||
						(section.title === OPTIONAL ? 'Optional' : '')}</span
				>
			</summary>
			<div class="list__rows">
				{#each section.rows as f (f.key)}
					{@const math = detail(section.kind, f, fields, values)}
					<div class="list__row">
						<div class="list__label">
							<label for={inputId(f.key)}>{f.name}</label>
							{#if math}<span class="list__math">{math}</span>{/if}
						</div>
						<div class="list__input">
							<SheetCell
								id={inputId(f.key)}
								options={f.options}
								suffix={unit(f)}
								placeholder={dollars(f, suggested(f, values))}
								value={f.options ? String(values[f.key] || f.fallback || '') : shown(f)}
								oninput={(text) => set(f.key, f.options ? text : cleanNumber(text))}
								onfocus={() => (focusKey = f.key)}
								onblur={() => (focusKey = '')}
								onkeydown={move}
							/>
						</div>
					</div>
				{/each}
				{#each sums(section) as row (row.label)}
					<div class="list__row list__row--sum">
						<span>{row.label}</span><span>{row.cells[0]}</span>
					</div>
				{/each}
			</div>
		</details>
	{/each}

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
	.list__help {
		position: sticky;
		top: calc(var(--quick-header-bottom, 0px) + var(--rt-space-2));
		z-index: calc(var(--rt-z-raised) + 4);
	}
	.list__stats {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		padding-block: var(--rt-space-1);
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
	}
	.list__stat {
		padding: var(--rt-space-2) var(--rt-space-3);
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
		position: absolute;
		inset: 0 0 auto;
		padding-inline: var(--rt-space-3);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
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
	.list__place {
		padding-block: var(--rt-space-4) var(--rt-space-3);
	}
	.list__group {
		border-top: 1px solid var(--rt-line);
	}
	.list__toggle {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 3.5rem;
		list-style: none;
		font-weight: var(--rt-weight-semibold);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		cursor: pointer;
	}
	.list__toggle::-webkit-details-marker {
		display: none;
	}
	.list__toggle:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.list__chevron {
		display: inline-flex;
		color: var(--rt-ink-2);
		transition: transform var(--rt-motion) var(--rt-motion-ease);
	}
	details[open] .list__chevron {
		transform: rotate(90deg);
	}
	.list__name {
		flex: 1;
	}
	.list__total--quiet {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		font-weight: var(--rt-weight-regular);
	}
	.list__rows {
		display: grid;
		gap: var(--rt-space-2);
		padding: 0 0 var(--rt-space-5) var(--rt-space-5);
	}
	.list__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		min-height: 2.75rem;
	}
	.list__row--sum {
		min-height: 1.75rem;
		font-weight: var(--rt-weight-semibold);
	}
	.list__label {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.list__label label {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.list__math {
		color: var(--rt-ink-2);
	}
	.list__input {
		flex: none;
		width: 9rem;
	}
	.list__address {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
	}
	.list__address label {
		padding-inline-end: var(--rt-space-4);
		font-weight: var(--rt-weight-semibold);
	}
	.list :global(.rt-sheet-cell) {
		border-radius: var(--rt-space-2);
	}
	.list :global(.rt-sheet-cell:not(:hover, :focus-within)) {
		background: var(--rt-wash);
	}
	.list__result {
		display: grid;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-4);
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
		padding-top: var(--rt-space-3);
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
	.list :global(:is(input, select)) {
		scroll-margin-block: calc(var(--quick-header-bottom, 0px) + var(--rt-space-8) * 3)
			var(--rt-space-8);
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
		.list__stat dd {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.list__chevron {
			transition: none;
		}
	}
</style>

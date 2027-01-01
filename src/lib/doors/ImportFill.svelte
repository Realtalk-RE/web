<script>
	import { tick, untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AskBox from './AskBox.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import DraftPreview from './DraftPreview.svelte';
	import LoanBoxes from './LoanBoxes.svelte';
	import PickOne from './PickOne.svelte';
	import StepBar from './StepBar.svelte';
	import { LOAN_KEYS } from './columns.js';
	import { FIELDS, entriesOf, errorsIn, keepSuggestions } from './fields.js';
	import { amountOf, newLoan } from './record.js';
	import { isReady } from './importer.js';
	import { countOf } from './numbers.js';

	let { session = $bindable(), saving = false, problem = '', onback, onfinish } = $props();

	const SECTIONS = [
		['The house', ['address', 'city', 'value', 'paid', 'boughtOn']],
		['Cash you put in', ['down', 'rehab', 'misc']],
		['Income', ['rent']],
		['Bills', ['tax', 'insurance']],
		['Set aside from rent', ['repairs', 'vacancy']]
	];
	const DATES = ['leaseEnds', 'insuranceEnds'];
	const MANAGER = ['company', 'management', 'managerEnds'];
	const HAS_LOAN = [
		{ id: 'yes', label: 'Yes, there’s a loan' },
		{ id: 'no', label: 'No, it’s paid off' }
	];
	const MANAGERS = [
		{ id: 'me', label: 'I do' },
		{ id: 'company', label: 'A property manager' }
	];

	const run = untrack(() =>
		session.list.flatMap((found, i) => (found.duplicate || isReady(found) ? [] : [i]))
	);
	const names = untrack(() => run.map((i) => session.list[i].draft.address || 'No address'));
	let at = $state(0);
	let reach = $state(0);
	let checked = $state(false);
	let more = $state(false);
	let screen = $state();

	const found = $derived(session.list[run[at]]);
	const draft = $derived(found.draft);
	const managed = $derived(draft.managedBy === 'company');
	const asksManager = $derived(found.ask.includes('managedBy'));
	const managerKeys = $derived(
		managed ? MANAGER.filter((key) => found.ask.includes(key) || asksManager) : []
	);
	const extras = $derived([
		...['use', 'credit'].filter((key) => found.extra.includes(key)),
		...(managed
			? ['managerName', 'managerPhone', 'managerEmail'].filter(
					(key) => found.extra.includes(key) || asksManager
				)
			: [])
	]);
	const sections = $derived(
		SECTIONS.map(([title, keys]) => ({
			title,
			keys: keys.filter((key) => found.ask.includes(key))
		})).filter(({ keys }) => keys.length)
	);
	const dates = $derived(DATES.filter((key) => found.ask.includes(key)));
	const loans = $derived(
		draft.hasLoan === 'yes'
			? draft.loans
					.map((_, index) => ({ index, fields: found.loanAsk[index] ?? LOAN_KEYS }))
					.filter(({ fields }) => fields.length)
			: []
	);
	const entries = $derived(
		entriesOf(
			draft,
			[...sections.flatMap(({ keys }) => keys), ...dates, ...managerKeys, ...extras],
			loans,
			{ fresh: true }
		)
	);
	const errors = $derived(checked ? errorsIn(entries) : {});
	const suggestionOf = (key) => entries.find((entry) => entry.id === key)?.suggestion ?? null;
	const quote = (key) =>
		found.said[key] ? `Your file says “${found.said[key].slice(0, 40)}”` : '';
	const quotes = $derived(Object.fromEntries(LOAN_KEYS.map((key) => [key, quote(key)])));

	async function passes() {
		checked = true;
		const [bad] = Object.keys(errorsIn(entries));
		if (!bad) return true;
		if (extras.includes(bad)) more = true;
		await tick();
		document.getElementById(`door-${bad}`)?.focus();
		return false;
	}

	async function go(next) {
		at = next;
		reach = Math.max(reach, next);
		checked = false;
		more = false;
		await tick();
		screen?.focusTitle();
	}

	async function next() {
		if (saving || !(await passes())) return;
		keepSuggestions(entries);
		found.done = true;
		if (at < run.length - 1) go(at + 1);
		else onfinish();
	}

	async function jump(to) {
		if (to === at) return;
		if (to > at) {
			if (!(await passes())) return;
			keepSuggestions(entries);
			found.done = true;
		}
		go(to);
	}

	async function later() {
		const typedWrong = entries.some(
			({ id, target, key }) => String(target[key]).trim() && errorsIn(entries)[id]
		);
		if (typedWrong && !(await passes())) return;
		onfinish();
	}

	function setLoan(choice) {
		draft.hasLoan = choice;
		if (choice !== 'yes' || draft.loans.length) return;
		draft.loans.push(newLoan('30-yr fixed'));
		found.loanAsk = [LOAN_KEYS];
	}
</script>

{#snippet box(key)}
	<AskBox
		id={key}
		spec={FIELDS[key]}
		value={draft[key]}
		suggestion={suggestionOf(key)}
		error={errors[key]}
		hint={quote(key)}
		rent={amountOf(draft.rent)}
		onedit={(value) => (draft[key] = value)}
	/>
{/snippet}

<DoorScreen
	bind:this={screen}
	step="Import portfolio · {run.length === 1
		? '1 property to finish'
		: `Property ${at + 1} of ${run.length}`}"
	title="What’s missing for {names[at]}?"
	note="We filled in the rest from your file. Leave a box blank if you don’t know it yet."
	onsubmit={next}
>
	{#snippet top()}
		<Button variant="link" onclick={onback}>‹ Go back</Button>
		{#if at < run.length - 1}
			<Button variant="link" disabled={saving} onclick={later}>Finish the rest later</Button>
		{/if}
		{#if run.length > 1}<StepBar {names} {at} {reach} onpick={jump} />{/if}
	{/snippet}
	{#snippet side()}
		<DraftPreview {draft} onphoto={(image) => (draft.image = image)} />
	{/snippet}
	{#snippet footer()}
		{#if problem}<p class="fill__problem" role="alert">{problem}</p>{/if}
		{#if at}<Button variant="tertiary" onclick={() => go(at - 1)}>Back</Button>{/if}
		<Button type="submit" disabled={saving}>
			{at < run.length - 1
				? 'Next property'
				: `Add ${countOf(session.list.filter((q) => !q.duplicate).length)} to My doors`}
		</Button>
	{/snippet}

	<div class="fill__boxes">
		{#each sections as { title, keys } (title)}
			<h3>{title}</h3>
			{#each keys as key (key)}{@render box(key)}{/each}
		{/each}
		{#if found.ask.includes('hasLoan') || loans.length}
			<h3>Loan</h3>
			{#if found.ask.includes('hasLoan')}
				<PickOne
					question="Is there a loan on it?"
					value={draft.hasLoan}
					options={HAS_LOAN}
					onpick={setLoan}
				/>
			{/if}
			{#each loans as { index, fields } (index)}
				{#if draft.loans.length > 1}
					<h4>
						Loan {index + 1}{draft.loans[index].servicer && !fields.includes('servicer')
							? ` with ${draft.loans[index].servicer}`
							: ''}
					</h4>
				{/if}
				<LoanBoxes
					loan={draft.loans[index]}
					{index}
					{fields}
					{entries}
					{errors}
					hints={index ? {} : quotes}
					onedit={(key, value) => (draft.loans[index][key] = value)}
				/>
			{/each}
		{/if}
		{#if dates.length}
			<h3>Renewal dates</h3>
			{#each dates as key (key)}{@render box(key)}{/each}
		{/if}
		{#if asksManager || managerKeys.length}
			<h3>Property manager</h3>
			{#if asksManager}
				<PickOne
					question="Who manages it?"
					value={draft.managedBy}
					options={MANAGERS}
					onpick={(choice) => (draft.managedBy = choice)}
				/>
			{/if}
			{#each managerKeys as key (key)}{@render box(key)}{/each}
		{/if}
		{#if extras.length}
			{#if more}
				<h3>More details (optional)</h3>
				{#each extras as key (key)}{@render box(key)}{/each}
			{:else}
				<div class="fill__more">
					<Button variant="link" onclick={() => (more = true)}>Add more details (optional)</Button>
				</div>
			{/if}
		{/if}
	</div>
</DoorScreen>

<style>
	.fill__boxes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--rt-space-4);
	}
	h3,
	h4 {
		grid-column: 1 / -1;
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	h4 {
		color: var(--rt-ink-2);
	}
	.fill__more {
		grid-column: 1 / -1;
	}
	.fill__problem {
		flex: 1 1 100%;
		margin: 0;
		color: var(--rt-error);
	}
	@media (max-width: 30rem) {
		.fill__boxes {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>

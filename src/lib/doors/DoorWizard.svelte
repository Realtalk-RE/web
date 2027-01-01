<script>
	import { tick, untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AskBox from './AskBox.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import DraftPreview from './DraftPreview.svelte';
	import LoanBoxes from './LoanBoxes.svelte';
	import PickOne from './PickOne.svelte';
	import StepBar from './StepBar.svelte';
	import { cashIn, usd } from './numbers.js';
	import { amountOf, blankDraft, draftFrom, houseFrom, newLoan, positionOf } from './record.js';
	import { FIELDS, entriesOf, errorsIn, keepSuggestions } from './fields.js';
	import { LOAN_KEYS } from './columns.js';
	import { MORE_LOANS, STEPS } from './links.js';

	let {
		house = null,
		start = null,
		startStep = 'house',
		focusField = '',
		saving = false,
		problem = '',
		onsave,
		onleave,
		ondelete
	} = $props();

	const NAMES = ['The house', 'Cash you put in', 'Rent and costs', 'Loan', 'Dates and manager'];
	const QUESTIONS = [
		['Which house is it?', 'Start with the address. Only this first step is required.'],
		['How much cash did you put in?', 'This is how we work out your return on initial investment.'],
		[
			'What does it bring in, and what does it cost?',
			'Gray numbers are our estimates. Keep them, or type your own.'
		],
		['Is there a loan on it?', 'Have a recent mortgage statement handy if you can.'],
		[
			'What’s coming up, and who runs it?',
			'We show these dates in My doors so they don’t sneak up on you.'
		]
	];
	const HAS_LOAN = [
		{ id: 'yes', label: 'Yes, there’s a loan' },
		{ id: 'no', label: 'No, it’s paid off' }
	];
	const MANAGERS = [
		{ id: 'me', label: 'I do' },
		{ id: 'company', label: 'A property manager' }
	];
	const MANAGER_FIELDS = [
		'company',
		'management',
		'managerName',
		'managerPhone',
		'managerEmail',
		'managerEnds'
	];
	const HOUSE_FIRST = ['address', 'city', 'use', 'paid', 'boughtOn', 'value'];
	const HOUSE_MORE = ['type', 'units', 'sqft', 'beds', 'baths'];
	const COST_MORE = ['hoa', 'utilities', 'other'];
	const LAST = STEPS.length - 1;

	const first = untrack(() => !house);
	const fresh = untrack(() => first || house.costs.tax === null);
	const fromCard = untrack(() => start ?? null);
	let draft = $state(untrack(() => (house ? draftFrom(house) : { ...blankDraft(), ...start })));
	let step = $state(untrack(() => Math.max(0, STEPS.indexOf(startStep))));
	let reach = $state(untrack(() => (house ? LAST : step)));
	let checked = $state(false);
	let screen = $state();
	let moreHouse = $state(
		untrack(() => draft.type !== 'single-family' || draft.units !== '1' || !!draft.sqft)
	);
	let moreCosts = $state(untrack(() => COST_MORE.some((key) => amountOf(draft[key]))));

	const keys = $derived(
		[
			[...HOUSE_FIRST, ...HOUSE_MORE],
			['down', 'rehab', 'misc', 'credit'],
			['rent', 'tax', 'insurance', 'repairs', 'vacancy', ...COST_MORE],
			[],
			['leaseEnds', 'insuranceEnds', ...(draft.managedBy === 'company' ? MANAGER_FIELDS : [])]
		][step]
	);
	const loans = $derived(
		step === 3 && draft.hasLoan === 'yes'
			? draft.loans.map((_, index) => ({ index, fields: LOAN_KEYS }))
			: []
	);
	const entries = $derived(entriesOf(draft, keys, loans, { fresh }));
	const errors = $derived(checked ? errorsIn(entries) : {});
	const waiting = $derived(
		entries.some(({ target, key, suggestion }) => target[key] === '' && suggestion)
	);
	const need = $derived.by(() => {
		if (step > 1 && waiting) return 'Click Next to use the suggested numbers';
		if (draft.rent === '') return 'Needs the rent';
		if (draft.tax === '' || draft.insurance === '') return 'Needs property tax and insurance';
		return draft.hasLoan ? 'Needs the loan payment' : 'Needs the loan step';
	});
	const suggestionOf = (key) => entries.find((entry) => entry.id === key)?.suggestion ?? null;
	const isFromCard = (key) => !!fromCard?.[key] && fromCard[key] === draft[key];

	$effect(() => {
		if (!focusField) return;
		untrack(() => focusOn(focusField));
	});

	async function focusOn(id) {
		if (HOUSE_MORE.includes(id)) moreHouse = true;
		if (COST_MORE.includes(id)) moreCosts = true;
		await tick();
		document.getElementById(`door-${id}`)?.focus();
	}

	function passes() {
		checked = true;
		const [bad] = Object.keys(errorsIn(entries));
		if (bad) focusOn(bad);
		return !bad;
	}

	async function go(next) {
		step = next;
		reach = Math.max(reach, next);
		checked = false;
		await tick();
		screen?.focusTitle();
	}

	function jump(next) {
		if (next === step) return;
		if (next > step) {
			if (!passes()) return;
			keepSuggestions(entries);
		}
		go(next);
	}

	const save = () => onsave(houseFrom($state.snapshot(draft), house ?? {}));

	function next() {
		if (saving || !passes()) return;
		keepSuggestions(entries);
		if (step === LAST) save();
		else go(step + 1);
	}

	function finishLater() {
		if (saving || !passes()) return;
		if (step === 0) keepSuggestions(entries);
		save();
	}

	function addLoan(type) {
		draft.loans.push({ ...newLoan(type), escrow: 'no' });
		focusOn(`loan${draft.loans.length - 1}.loanType`);
	}

	function setLoan(choice) {
		draft.hasLoan = choice;
		if (choice === 'yes' && !draft.loans.length) draft.loans.push(newLoan('30-yr fixed'));
	}
</script>

{#snippet box(key)}
	<AskBox
		id={key}
		spec={FIELDS[key]}
		value={draft[key]}
		suggestion={suggestionOf(key)}
		error={errors[key]}
		rent={amountOf(draft.rent)}
		fromCard={isFromCard(key)}
		onedit={(value) => (draft[key] = value)}
	/>
{/snippet}

<DoorScreen
	bind:this={screen}
	step="{first ? 'Add a property' : `Edit ${house.address}`} · Step {step + 1} of {STEPS.length}"
	title={QUESTIONS[step][0]}
	note={step === 0 && !first ? 'Update anything that’s changed.' : QUESTIONS[step][1]}
	onsubmit={next}
>
	{#snippet top()}
		<Button variant="link" onclick={onleave}>‹ {first ? 'Add a property' : 'Go back'}</Button>
		{#if step < LAST}
			<Button variant="link" disabled={saving} onclick={finishLater}>
				{first ? 'Save and finish later' : 'Save and close'}
			</Button>
		{/if}
		<StepBar names={NAMES} at={step} {reach} onpick={jump} />
	{/snippet}
	{#snippet side()}
		<DraftPreview {draft} {need} onphoto={(image) => (draft.image = image)} />
	{/snippet}
	{#snippet footer()}
		{#if problem}<p class="wizard__problem" role="alert">{problem}</p>{/if}
		{#if !first && ondelete}
			<Button variant="link" disabled={saving} onclick={ondelete}>Delete property</Button>
		{/if}
		{#if step}
			<Button variant="tertiary" disabled={saving} onclick={() => go(step - 1)}>Back</Button>
		{/if}
		<Button type="submit" disabled={saving}>
			{step < LAST ? 'Next' : first ? 'Add to My doors' : 'Save changes'}
		</Button>
	{/snippet}

	{#if fromCard && step === 0}
		<p class="wizard__card">
			Filled in from your deal card. Those were your numbers before you bought, so change anything
			that came out different.
		</p>
	{/if}

	<div class="wizard__boxes">
		{#if step === 0}
			{#each HOUSE_FIRST as key (key)}
				{@render box(key)}
			{/each}
			{#if moreHouse}
				{#each HOUSE_MORE as key (key)}{@render box(key)}{/each}
			{:else}
				<div class="wizard__more">
					<Button variant="link" onclick={() => focusOn('type')}>
						Add the type, size and number of doors
					</Button>
				</div>
			{/if}
		{:else if step === 1}
			{#each keys as key (key)}{@render box(key)}{/each}
			<div class="wizard__total">
				<span>Cash you put in</span>
				<b>{usd(cashIn(houseFrom(draft)))}</b>
			</div>
		{:else if step === 2}
			<h3>Income</h3>
			{@render box('rent')}
			<h3>Bills</h3>
			{@render box('tax')}
			{@render box('insurance')}
			<h3>Set aside from rent</h3>
			{@render box('repairs')}
			{@render box('vacancy')}
			{#if moreCosts}
				<h3>Other costs</h3>
				{#each COST_MORE as key (key)}{@render box(key)}{/each}
			{:else}
				<div class="wizard__more">
					<Button variant="link" onclick={() => focusOn('hoa')}>
						Add HOA, utilities or other costs
					</Button>
				</div>
			{/if}
		{:else if step === 3}
			<PickOne
				hidden
				question="Is there a loan on it?"
				value={draft.hasLoan}
				options={HAS_LOAN}
				onpick={setLoan}
			/>
			{#if draft.hasLoan === 'yes'}
				{#each draft.loans as loan, index (index)}
					<div class="wizard__loan">
						<h3>{draft.loans.length > 1 ? positionOf(index) : 'Loan details'}</h3>
						{#if index}
							<Button variant="link" onclick={() => draft.loans.splice(index, 1)}>Remove</Button>
						{/if}
					</div>
					<LoanBoxes
						{loan}
						{index}
						{entries}
						{errors}
						fields={LOAN_KEYS}
						onedit={(key, value) => (draft.loans[index][key] = value)}
					/>
				{/each}
				<div class="wizard__more">
					<h3>Any other loans on it?</h3>
					<div class="wizard__add">
						<Button
							id="door-{MORE_LOANS}"
							variant="outline"
							size="compact"
							onclick={() => addLoan('30-yr fixed')}
						>
							Add a {positionOf(draft.loans.length).toLowerCase().replace(' ', '-')} loan
						</Button>
						<Button variant="outline" size="compact" onclick={() => addLoan('HELOC')}>
							Add a HELOC
						</Button>
					</div>
				</div>
			{/if}
		{:else}
			<h3>Renewal dates</h3>
			{@render box('leaseEnds')}
			{@render box('insuranceEnds')}
			<PickOne
				question="Who manages it?"
				value={draft.managedBy}
				options={MANAGERS}
				onpick={(choice) => (draft.managedBy = choice)}
			/>
			{#if draft.managedBy === 'company'}
				{#each MANAGER_FIELDS as key (key)}{@render box(key)}{/each}
			{/if}
		{/if}
	</div>
</DoorScreen>

<style>
	.wizard__boxes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--rt-space-4);
	}
	h3 {
		grid-column: 1 / -1;
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.wizard__more,
	.wizard__total,
	.wizard__loan {
		grid-column: 1 / -1;
	}
	.wizard__total,
	.wizard__loan {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	.wizard__add {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
	}
	.wizard__total {
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
		font-weight: var(--rt-weight-semibold);
	}
	.wizard__total b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: inherit;
	}
	.wizard__card {
		margin: 0;
		padding: var(--rt-space-3) var(--rt-space-4);
		border-radius: var(--rt-radius-card);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
	}
	.wizard__problem {
		flex: 1 1 100%;
		margin: 0;
		color: var(--rt-error);
	}
	@media (max-width: 30rem) {
		.wizard__boxes {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>

<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import PickOne from './PickOne.svelte';
	import { COLUMN_NAMES, PRIVATE, WORKED_OUT } from './columns.js';
	import { columnUse, isReady, missingFrom, moveColumn, pickUnit } from './importer.js';
	import { countOf } from './numbers.js';
	import { LIST } from './links.js';

	let {
		session,
		houses,
		saving = false,
		problem = '',
		onchange,
		onrestart,
		onfill,
		onadd
	} = $props();

	const UNITS = [
		{ id: 'year', label: 'Per year' },
		{ id: 'month', label: 'Per month' }
	];
	const USES = [
		{ value: '', label: 'Not used' },
		...Object.entries(COLUMN_NAMES).map(([value, label]) => ({ value, label }))
	];
	const NAMED = 3;

	let showing = $state(false);

	const fresh = $derived(session.list.filter((found) => !found.duplicate));
	const open = $derived(fresh.filter((found) => !isReady(found)));
	const hidden = $derived(session.columns.filter((key) => key === PRIVATE).length);
	const summary = $derived.by(() => {
		const ready = fresh.length - open.length;
		const repeats = session.list.length - fresh.length;
		const parts = [
			ready && countOf(ready, 'is ready', 'are ready'),
			open.length && `${countOf(open.length, 'needs', 'need')} a few things from you`,
			repeats &&
				`${countOf(repeats, 'is', 'are')} already in My doors, so we’ll leave ${repeats === 1 ? 'it' : 'them'} alone`
		].filter(Boolean);
		return `${parts.join('. ')}.`;
	});
	const skipped = $derived(
		[
			hidden &&
				`We skipped ${countOf(hidden, 'column', 'columns')} that looked private, like a login or password.`,
			session.passed &&
				`We skipped ${countOf(session.passed, 'row', 'rows')} that ${session.passed === 1 ? 'isn’t a property, like a total.' : 'aren’t properties, like totals.'}`
		]
			.filter(Boolean)
			.join(' ')
	);

	function missingLine(found) {
		const missing = missingFrom(found);
		const more = missing.length > NAMED ? ` and ${missing.length - NAMED} more` : '';
		return `Missing: ${missing.slice(0, NAMED).join(', ')}${more}`;
	}

	function next() {
		if (open.length) onfill();
		else onadd(fresh);
	}
</script>

<DoorScreen
	title="We found {countOf(session.list.length)}"
	note={summary}
	onsubmit={fresh.length ? next : undefined}
>
	{#snippet top()}
		<Button variant="link" href={LIST}>‹ My doors</Button>
		<Button variant="link" onclick={onrestart}>Use a different file</Button>
	{/snippet}
	{#snippet footer()}
		{#if problem}<p class="review__problem" role="alert">{problem}</p>{/if}
		{#if fresh.length}
			<Button type="submit" disabled={saving}>
				{open.length ? 'Fill in what’s missing' : `Add ${countOf(fresh.length)} to My doors`}
			</Button>
		{:else}
			<Button href={LIST}>Back to My doors</Button>
		{/if}
	{/snippet}

	{#if !session.touched}
		{#each session.vague as key (key)}
			<PickOne
				question="Is “{session.head[
					session.columns.indexOf(key)
				]}” in your file per year or per month?"
				value={session.units[key]}
				options={UNITS}
				onpick={(unit) => onchange(pickUnit(session, key, unit, houses))}
			/>
		{/each}
	{/if}

	<ul class="review__list">
		{#each session.list as found, i (i)}
			{@const ready = isReady(found)}
			<li>
				<span class="review__house">
					<b>{found.draft.address || 'No address in the file'}</b>
					<small>{found.duplicate || ready ? found.draft.city : missingLine(found)}</small>
				</span>
				<span class="review__state" class:review__state--ready={ready && !found.duplicate}>
					{found.duplicate
						? 'Already added'
						: ready
							? 'Ready'
							: countOf(missingFrom(found).length, 'thing', 'things')}
				</span>
			</li>
		{/each}
	</ul>

	<div>
		<Button variant="link" aria-expanded={showing} onclick={() => (showing = !showing)}>
			{showing ? 'Hide' : 'See'} how we read your file
		</Button>
	</div>
	{#if showing}
		<div class="review__columns">
			{#each session.head as heading, i (i)}
				{#if heading}
					{@const key = session.columns[i]}
					{#if key === PRIVATE || key === WORKED_OUT || session.touched}
						<div class="review__fixed">
							<small>{heading}</small>
							<span>{columnUse(key)}</span>
						</div>
					{:else}
						<Field
							label={heading}
							options={USES}
							bind:value={() => key, (use) => onchange(moveColumn(session, i, use, houses))}
						/>
					{/if}
				{/if}
			{/each}
		</div>
	{/if}
	{#if skipped}<p class="review__skipped">{skipped}</p>{/if}
</DoorScreen>

<style>
	.review__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.review__list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.review__house {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.review__house b {
		font-weight: var(--rt-weight-semibold);
	}
	small,
	.review__skipped {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.review__state {
		flex: none;
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
	}
	.review__state--ready {
		color: var(--rt-up);
	}
	.review__columns {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: var(--rt-space-3);
	}
	.review__fixed {
		display: flex;
		flex-direction: column;
		padding: var(--rt-space-1) var(--rt-space-4);
		overflow-wrap: anywhere;
	}
	.review__skipped {
		margin: 0;
	}
	.review__problem {
		flex: 1 1 100%;
		margin: 0;
		color: var(--rt-error);
	}
</style>

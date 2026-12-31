<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import PropertyTable from '#lib/doors/PropertyTable.svelte';
	import { sortHoldings } from '#lib/portfolio/holdings.js';
	import DealTop from '#lib/vault/DealTop.svelte';
	import { setContact, setLastContact, setNotes } from '#lib/vault/deals.js';
	import { CONTACT_ROLES, dayText, roleLabel, watchRow } from '#lib/vault/watchRows.js';

	let { deals = [], onopen, onchange } = $props();

	const COLUMNS = [
		{ key: 'contact', label: 'Contact', fixed: true, words: true },
		{ key: 'phone', label: 'Number', fixed: true, words: true },
		{ key: 'email', label: 'Email', fixed: true, words: true },
		{
			key: 'lastContact',
			label: 'Last contacted',
			words: true,
			order: { asc: 'oldest first', desc: 'newest first' }
		},
		{ key: 'notes', label: 'Notes', fixed: true, words: true }
	];
	const BOXES = {
		contact: { label: 'Name', add: 'Add contact', what: 'Contact' },
		phone: { label: 'Number', add: 'Add number', what: 'Number', type: 'tel' },
		email: { label: 'Email', add: 'Add email', what: 'Email', type: 'email' },
		lastContact: { label: 'Last contacted', add: 'Add date', what: 'Last contacted', type: 'date' },
		notes: { label: 'Notes', add: 'Add notes', what: 'Notes', kind: 'multiline' }
	};

	let sort = $state({ key: 'title', dir: 'asc' });
	let editing = $state(null);
	let typed = $state('');
	let role = $state('');
	let problem = $state('');
	let form = $state();
	let pressing = false;

	const rows = $derived(sortHoldings(deals.map(watchRow), sort));
	const idOf = (deal, key) => `watch-${key}-${deal.id}`;

	function storedText(deal, key) {
		if (key === 'contact') return deal.contact?.name ?? '';
		if (key === 'notes' || key === 'lastContact') return deal[key];
		return deal.contact?.[key] ?? '';
	}
	function shownText(deal, key) {
		if (key === 'lastContact') return dayText(deal.lastContact);
		return storedText(deal, key) || (key === 'contact' ? roleLabel(deal.contact?.role) : '');
	}

	async function start(deal, key) {
		editing = { deal, key };
		typed = storedText(deal, key);
		role = deal.contact?.role ?? '';
		problem = '';
		await tick();
		form?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		document.getElementById(`${idOf(deal, key)}-box`)?.focus({ preventScroll: true });
	}

	async function finish(refocus) {
		const { deal, key } = editing;
		editing = null;
		if (!refocus) return;
		await tick();
		document.getElementById(idOf(deal, key))?.focus();
	}

	function store({ id, contact }, key) {
		if (key === 'notes') return setNotes(id, typed.trim());
		if (key === 'lastContact') return setLastContact(id, typed);
		const change = key === 'contact' ? { name: typed, role } : { [key]: typed };
		return setContact(id, { ...contact, ...change });
	}

	function save(refocus) {
		if (!editing) return;
		const { deal, key } = editing;
		const same = typed.trim() === storedText(deal, key).trim();
		if (same && (key !== 'contact' || role === (deal.contact?.role ?? ''))) return finish(refocus);
		problem = store(deal, key) ? '' : 'We couldn’t save that. Try again.';
		if (problem) return;
		onchange?.();
		finish(refocus);
	}

	function onkeydown(event) {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		finish(true);
	}
	function onfocusout(event) {
		if (pressing || !event.relatedTarget || form?.contains(event.relatedTarget)) return;
		save(false);
	}
	function onclickcapture(event) {
		pressing = false;
		if (editing && !form?.contains(event.target)) save(false);
	}
</script>

<svelte:window onpointerdowncapture={() => (pressing = true)} {onclickcapture} />

{#snippet house(row)}
	<DealTop
		small
		address={row.title}
		image={row.image}
		strategy={row.strategy}
		emptyPhoto="No photo yet"
	/>
{/snippet}

{#snippet cell(row, key)}
	{@const box = BOXES[key]}
	{@const text = shownText(row.deal, key)}
	{#if editing?.deal.id === row.id && editing.key === key}
		<form
			bind:this={form}
			class="edit"
			class:edit--wide={key === 'contact' || key === 'notes'}
			novalidate
			onsubmit={(event) => {
				event.preventDefault();
				save(true);
			}}
			{onkeydown}
			{onfocusout}
		>
			{#if key === 'contact'}
				<SegmentedControl
					size="small"
					label="Who they are"
					options={CONTACT_ROLES}
					active={role}
					onchange={(next) => (role = next)}
				/>
			{/if}
			<Input
				id="{idOf(row.deal, key)}-box"
				label={box.label}
				kind={box.kind}
				type={box.type}
				error={problem}
				bind:value={typed}
			/>
			{#if key === 'contact' || key === 'notes'}
				<span><Button variant="primary" size="compact" type="submit">Save</Button></span>
			{/if}
		</form>
	{:else}
		<Button
			id={idOf(row.deal, key)}
			variant="ghost"
			size="small"
			aria-label="{box.what} for {row.title}: {text || 'blank'}. Change"
			onclick={() => start(row.deal, key)}
		>
			<span class="text" class:text--add={!text} class:text--long={key === 'notes' && text}
				>{text || box.add}</span
			>
		</Button>
		{#if key === 'contact' && row.deal.contact?.name && row.deal.contact.role}
			<small class="role">{roleLabel(row.deal.contact.role)}</small>
		{/if}
	{/if}
{/snippet}

{#snippet cells(row)}
	{#each COLUMNS as column (column.key)}
		<td class="table__text">{@render cell(row, column.key)}</td>
	{/each}
{/snippet}

<PropertyTable
	houseLabel="Name"
	columns={COLUMNS}
	{rows}
	bind:sort
	{house}
	{cells}
	onopen={(row) => onopen(row.deal)}
/>

<style>
	.edit {
		scroll-margin-inline: var(--rt-gutter);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		width: 13rem;
	}
	.edit--wide {
		width: 18rem;
	}
	.text {
		white-space: nowrap;
	}
	.text--add {
		color: var(--rt-blue-text);
	}
	.text--long {
		display: -webkit-box;
		overflow: hidden;
		width: 18rem;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		white-space: pre-line;
		overflow-wrap: anywhere;
		text-align: left;
	}
	.role {
		display: block;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-regular);
	}
</style>

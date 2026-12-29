<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SideScroll from './SideScroll.svelte';
	import { changeCell, isTotalRow, showCell, showTotal } from './sheet.js';
	import { IMPORT } from './links.js';

	let { sheets, houses, saving = false, onopen, onchange } = $props();

	let editing = $state(null);
	let typed = $state('');
	let problem = $state('');
	let leaving = false;

	const houseIn = (sheet, r) => houses.find((house) => house.id === sheet.owners[r]?.id) ?? null;
	const idOf = (s, r, c) => `sheet-${s}-${r}-${c}`;
	const isEditing = (s, r, c) => editing?.s === s && editing.r === r && editing.c === c;
	const isLabel = (row) => !!row[0] && row.filter(Boolean).length === 1;

	async function start(s, r, c, text) {
		editing = { s, r, c, was: text };
		typed = text;
		problem = '';
		leaving = false;
		await tick();
		document.getElementById(`${idOf(s, r, c)}-box`)?.select();
	}

	async function finish(refocus) {
		const { s, r, c } = editing;
		leaving = true;
		editing = null;
		if (!refocus) return;
		await tick();
		document.getElementById(idOf(s, r, c))?.focus();
	}

	async function save(refocus) {
		if (!editing || leaving || saving) return;
		const { s, r, c, was } = editing;
		if (typed.trim() === was.trim()) return finish(refocus);
		const result = changeCell(sheets[s], r, c, typed, houseIn(sheets[s], r));
		problem = result.error || (await onchange(s, result.sheet, result.house));
		if (!problem) await finish(refocus);
	}

	function cancel(event) {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		finish(true);
	}
</script>

{#if !sheets.length}
	<EmptyState
		icon="spreadsheet"
		title="See your properties the way you set them up"
		note="Import your spreadsheet and we’ll show it here with your own columns, in your own order."
	>
		{#snippet action()}<Button href={IMPORT}>Import portfolio</Button>{/snippet}
	</EmptyState>
{:else}
	<p class="original__note">
		Click any number to change it. Both displays stay in sync.
		{sheets.some((sheet) => sheet.hidPrivate) ? 'Private columns, like logins, are left out.' : ''}
	</p>
	{#each sheets as sheet, s (sheet.name)}
		<SideScroll label="{sheet.name}, scrolls left and right">
			<table>
				{#if sheets.length > 1}<caption>{sheet.name}</caption>{/if}
				<thead>
					<tr>
						{#each sheet.head as heading, c (c)}<th scope="col">{heading}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each sheet.rows as row, r (r)}
						{@const house = houseIn(sheet, r)}
						{@const total = isTotalRow(sheet, r)}
						<tr class:original__strong={total || isLabel(row)}>
							{#each { length: row.length }, c (c)}
								{#if total}
									<td>{showTotal(sheet, r, c, (i) => houseIn(sheet, i))}</td>
								{:else}
									{@const cell = showCell(sheet, r, c, house)}
									<td>
										{#if isEditing(s, r, c)}
											<form
												class="original__edit"
												novalidate
												onsubmit={(event) => {
													event.preventDefault();
													save(true);
												}}
												onkeydown={cancel}
												onfocusout={(event) =>
													event.currentTarget.contains(event.relatedTarget) || save(false)}
											>
												<Input
													id="{idOf(s, r, c)}-box"
													label={sheet.head[c] || `Column ${c + 1}`}
													error={problem}
													bind:value={typed}
												/>
											</form>
										{:else if cell.isHouse && cell.text}
											<Button
												variant="ghost"
												size="small"
												aria-haspopup="dialog"
												onclick={() => onopen(house)}>{cell.text}</Button
											>
										{:else if cell.editable}
											<Button
												id={idOf(s, r, c)}
												variant="ghost"
												size="small"
												aria-label="{sheet.head[c] ||
													`Column ${c + 1}`} for {house.address}: {cell.text || 'blank'}. Change"
												onclick={() => start(s, r, c, cell.text)}>{cell.text || ' '}</Button
											>
										{:else}
											{cell.text}
											{#if cell.stale}<small>Before your changes</small>{/if}
										{/if}
									</td>
								{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</SideScroll>
	{/each}
{/if}

<style>
	.original__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
	}
	caption {
		padding: var(--rt-space-2) var(--rt-gutter);
		text-align: left;
		font-weight: var(--rt-weight-semibold);
	}
	th,
	td {
		padding: var(--rt-space-2) var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
		text-align: left;
		font-weight: var(--rt-weight-regular);
		white-space: nowrap;
	}
	th {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	th:first-child,
	td:first-child {
		position: sticky;
		z-index: var(--rt-z-raised);
		left: 0;
		padding-left: var(--rt-gutter);
		background: var(--rt-paper);
	}
	td :global(.rt-button) {
		justify-content: flex-start;
		min-width: 3rem;
		padding: 0;
		font-weight: inherit;
	}
	.original__strong td {
		font-weight: var(--rt-weight-semibold);
	}
	.original__edit {
		width: 11rem;
		white-space: normal;
	}
	small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

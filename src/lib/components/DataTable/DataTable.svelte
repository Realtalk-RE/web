<script>
	import Icon from '../Icon/Icon.svelte';
	import Checkbox from '../Toggle/Checkbox.svelte';

	let {
		columns = [],
		rows = [],
		caption = '',
		selectable = false,
		selected = $bindable([]),
		filterable = false,
		filterLabel = 'Filter',
		reorderable = false,
		pageSize = 0,
		strokes = 'lines',
		totals = null,
		sort = $bindable({ key: '', dir: 'asc' }),
		onreorder,
		toolbar
	} = $props();

	let order = $state([]);
	let query = $state('');
	let page = $state(1);
	let dragging = $state('');
	let over = $state('');

	const ordered = $derived.by(() => {
		const known = order.filter((key) => columns.some((c) => c.key === key));
		const rest = columns.filter((c) => !known.includes(c.key)).map((c) => c.key);
		return [...known, ...rest].map((key) => columns.find((c) => c.key === key));
	});

	const text = (value) => String(value ?? '');
	const number = (value) => {
		const parsed = Number(text(value).replace(/[^0-9.\-+]/g, '').replace(/^\+/, ''));
		return Number.isFinite(parsed) && /\d/.test(text(value)) ? parsed : null;
	};

	const filtered = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		if (!needle) return rows;
		return rows.filter((row) =>
			ordered.some((column) => text(row[column.key]).toLowerCase().includes(needle))
		);
	});

	const sorted = $derived.by(() => {
		if (!sort.key) return filtered;
		const direction = sort.dir === 'asc' ? 1 : -1;
		return [...filtered].sort((a, b) => {
			const left = number(a[sort.key]);
			const right = number(b[sort.key]);
			if (left !== null && right !== null) return (left - right) * direction;
			return text(a[sort.key]).localeCompare(text(b[sort.key])) * direction;
		});
	});

	const pages = $derived(pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1);
	const visible = $derived(
		pageSize ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted
	);
	const allOnPage = $derived(visible.length > 0 && visible.every((row) => selected.includes(row.id)));

	const pageItems = $derived.by(() => {
		if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
		const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
		const unique = [...new Set(near)].sort((a, b) => a - b);
		return unique.flatMap((n, i) => (i && n - unique[i - 1] > 1 ? ['gap', n] : [n]));
	});

	$effect(() => {
		query;
		page = 1;
	});

	$effect(() => {
		if (page > pages) page = pages;
	});

	function toggleSort(key) {
		sort = sort.key === key && sort.dir === 'asc' ? { key, dir: 'desc' } : { key, dir: 'asc' };
	}

	function togglePage(on) {
		const ids = visible.map((row) => row.id);
		selected = on ? [...new Set([...selected, ...ids])] : selected.filter((id) => !ids.includes(id));
	}

	function toggleRow(id, on) {
		selected = on ? [...selected, id] : selected.filter((item) => item !== id);
	}

	function move(from, to) {
		if (!from || !to || from === to) return;
		const keys = ordered.map((c) => c.key);
		keys.splice(keys.indexOf(from), 1);
		keys.splice(keys.indexOf(to), 0, from);
		order = keys;
		onreorder?.(keys);
	}

	function nudge(event, key) {
		const keys = ordered.map((c) => c.key);
		const at = keys.indexOf(key);
		const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
		const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
		if (!step) return;
		event.preventDefault();
		const next = keys[at + (rtl ? -step : step)];
		move(key, next);
	}

	const alignOf = (column) =>
		column.align ?? (column.kind === 'number' || column.kind === 'signed' ? 'end' : 'start');

	const signOf = (value) => {
		const first = text(value).trim().charAt(0);
		if (first === '+') return 'up';
		if (first === '-' || first === '−') return 'down';
		return '';
	};
</script>

<div class="rt-data-table" class:rt-data-table--bare={strokes === 'none'}>
	{#if filterable || toolbar}
		<div class="rt-data-table__bar">
			{#if filterable}
				<label class="rt-data-table__filter">
					<Icon name="search" size={16} />
					<input type="search" placeholder={filterLabel} aria-label={filterLabel} bind:value={query} />
				</label>
			{/if}
			{#if toolbar}<div class="rt-data-table__tools">{@render toolbar()}</div>{/if}
		</div>
	{/if}

	<div class="rt-data-table__scroll">
		<table>
			{#if caption}<caption class="rt-data-table__caption">{caption}</caption>{/if}
			<thead>
				<tr>
					{#if selectable}
						<th scope="col" class="rt-data-table__check">
							<Checkbox
								label=""
								checked={allOnPage}
								onchange={(on) => togglePage(on)}
							/>
						</th>
					{/if}
					{#each ordered as column (column.key)}
						<th
							scope="col"
							class:rt-data-table__over={over === column.key && dragging !== column.key}
							data-align={alignOf(column)}
							aria-sort={sort.key === column.key
								? sort.dir === 'asc'
									? 'ascending'
									: 'descending'
								: undefined}
							ondragover={(event) => {
								if (!dragging) return;
								event.preventDefault();
								over = column.key;
							}}
							ondragleave={() => (over = '')}
							ondrop={(event) => {
								event.preventDefault();
								move(dragging, column.key);
								dragging = '';
								over = '';
							}}
						>
							<span class="rt-data-table__head">
								{#if reorderable}
									<button
										type="button"
										class="rt-data-table__grip"
										draggable="true"
										aria-label="Move {column.label} column"
										ondragstart={(event) => {
											dragging = column.key;
											event.dataTransfer?.setData('text/plain', column.key);
										}}
										ondragend={() => {
											dragging = '';
											over = '';
										}}
										onkeydown={(event) => nudge(event, column.key)}
									>
										<Icon name="grip" size={14} />
									</button>
								{/if}
								{#if column.sortable !== false}
									<button
										type="button"
										class="rt-data-table__sort"
										onclick={() => toggleSort(column.key)}
									>
										<span>{column.label}</span>
										<span
											class="rt-data-table__arrow"
											class:rt-data-table__arrow--on={sort.key === column.key}
											class:rt-data-table__arrow--up={sort.key === column.key && sort.dir === 'asc'}
										>
											<Icon name="chevron-down" size={14} weight="bold" />
										</span>
									</button>
								{:else}
									<span>{column.label}</span>
								{/if}
							</span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each visible as row (row.id)}
					<tr class:rt-data-table__picked={selected.includes(row.id)}>
						{#if selectable}
							<td class="rt-data-table__check">
								<Checkbox
									label=""
									checked={selected.includes(row.id)}
									onchange={(on) => toggleRow(row.id, on)}
								/>
							</td>
						{/if}
						{#each ordered as column (column.key)}
							<td data-align={alignOf(column)}>
								{#if column.kind === 'chip' && row[column.key]}
									<span class="rt-data-table__chip">{row[column.key]}</span>
								{:else if column.kind === 'signed'}
									<span class="rt-data-table__signed rt-data-table__signed--{signOf(row[column.key])}">
										{row[column.key] ?? ''}
									</span>
								{:else}
									{row[column.key] ?? ''}
								{/if}
							</td>
						{/each}
					</tr>
				{:else}
					<tr>
						<td class="rt-data-table__empty" colspan={ordered.length + (selectable ? 1 : 0)}>
							Nothing matches.
						</td>
					</tr>
				{/each}
			</tbody>
			{#if totals}
				<tfoot>
					<tr>
						{#if selectable}<td class="rt-data-table__check"></td>{/if}
						{#each ordered as column (column.key)}
							<td data-align={alignOf(column)}>{totals[column.key] ?? ''}</td>
						{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
	</div>

	{#if pageSize && pages > 1}
		<nav class="rt-data-table__pages" aria-label="Pages">
			<span class="rt-data-table__count">
				{#if selectable && selected.length}{selected.length} selected · {/if}{sorted.length} rows
			</span>
			<span class="rt-data-table__numbers">
				<button
					type="button"
					class="rt-data-table__page"
					aria-label="Previous page"
					disabled={page === 1}
					onclick={() => (page -= 1)}
				>
					<Icon name="chevron-left" size={14} weight="bold" />
				</button>
				{#each pageItems as item, i (item === 'gap' ? `gap-${i}` : item)}
					{#if item === 'gap'}
						<span class="rt-data-table__gap" aria-hidden="true">…</span>
					{:else}
						<button
							type="button"
							class="rt-data-table__page"
							class:rt-data-table__page--on={item === page}
							aria-current={item === page ? 'page' : undefined}
							onclick={() => (page = item)}
						>
							{item}
						</button>
					{/if}
				{/each}
				<button
					type="button"
					class="rt-data-table__page"
					aria-label="Next page"
					disabled={page === pages}
					onclick={() => (page += 1)}
				>
					<Icon name="chevron-right" size={14} weight="bold" />
				</button>
			</span>
		</nav>
	{/if}
</div>

<style>
	.rt-data-table {
		width: 100%;
		min-width: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink);
	}
	.rt-data-table__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-data-table__tools {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rt-data-table__filter {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		flex: 1;
		max-width: 20rem;
		height: 2rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.rt-data-table__filter input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		letter-spacing: inherit;
	}
	.rt-data-table__filter:focus-within {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-data-table__scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		min-width: max-content;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	.rt-data-table__caption {
		padding: var(--rt-space-3) var(--rt-space-4);
		color: var(--rt-ink-2);
		text-align: start;
	}
	th,
	td {
		padding: var(--rt-space-2) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
		text-align: start;
		white-space: nowrap;
		font-weight: 400;
	}
	th[data-align='end'],
	td[data-align='end'] {
		text-align: end;
	}
	thead th {
		height: 2.5rem;
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	thead th + th {
		box-shadow: inset 1px 0 var(--rt-line);
	}
	.rt-data-table__over {
		box-shadow: inset 2px 0 var(--rt-cta);
	}
	tbody td {
		height: 2.5rem;
	}
	.rt-data-table__check {
		width: 3rem;
		padding-inline-end: 0;
	}
	.rt-data-table__head {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	th[data-align='end'] .rt-data-table__head {
		flex-direction: row-reverse;
	}
	.rt-data-table__grip,
	.rt-data-table__sort,
	.rt-data-table__page {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		cursor: pointer;
	}
	.rt-data-table__grip {
		color: var(--rt-ink-2);
		opacity: 0.6;
		cursor: grab;
	}
	.rt-data-table__grip:active {
		cursor: grabbing;
	}
	.rt-data-table__grip:focus-visible,
	.rt-data-table__sort:focus-visible,
	.rt-data-table__page:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-data-table__arrow {
		display: inline-flex;
		opacity: 0.35;
		transition:
			rotate var(--rt-motion) var(--rt-motion-ease),
			opacity var(--rt-motion) var(--rt-motion-ease);
	}
	.rt-data-table__arrow--on {
		opacity: 1;
		color: var(--rt-ink);
	}
	.rt-data-table__arrow--up {
		rotate: 180deg;
	}
	.rt-data-table__chip {
		display: inline-flex;
		align-items: center;
		padding: 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.rt-data-table__signed--up {
		color: var(--rt-up);
	}
	.rt-data-table__signed--down {
		color: var(--rt-error);
	}
	.rt-data-table__picked td {
		background: color-mix(in srgb, var(--rt-cta) 6%, transparent);
	}
	.rt-data-table__empty {
		padding: var(--rt-space-5) var(--rt-space-4);
		color: var(--rt-ink-2);
		text-align: center;
	}
	@media (hover: hover) {
		tbody tr {
			transition: background-color var(--rt-motion) var(--rt-motion-ease);
		}
		tbody tr:hover {
			background: var(--rt-wash);
		}
	}
	.rt-data-table__pages {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		color: var(--rt-ink-2);
	}
	.rt-data-table__numbers {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
	}
	.rt-data-table__page,
	.rt-data-table__gap {
		justify-content: center;
		min-width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--rt-radius-pill);
	}
	.rt-data-table__gap {
		display: inline-flex;
		align-items: center;
	}
	.rt-data-table__page:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.rt-data-table__page--on {
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-weight: 600;
	}
	tfoot td {
		color: var(--rt-ink-2);
	}
	.rt-data-table--bare th,
	.rt-data-table--bare td,
	.rt-data-table--bare .rt-data-table__bar {
		border-bottom: 0;
	}
	.rt-data-table--bare thead th + th {
		box-shadow: none;
	}
	.rt-data-table--bare thead th {
		font-weight: 400;
	}
	.rt-data-table--bare tbody td:first-child {
		border-start-start-radius: var(--rt-radius-well);
		border-end-start-radius: var(--rt-radius-well);
	}
	.rt-data-table--bare tbody td:last-child {
		border-start-end-radius: var(--rt-radius-well);
		border-end-end-radius: var(--rt-radius-well);
	}
	@media (hover: hover) {
		.rt-data-table--bare tbody tr:hover {
			background: none;
		}
		.rt-data-table--bare tbody tr:hover td {
			background: var(--rt-wash);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-data-table__arrow,
		tbody tr {
			transition: none;
		}
	}
</style>

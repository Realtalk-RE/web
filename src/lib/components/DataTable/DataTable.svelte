<script>
	import Icon from '../Icon/Icon.svelte';

	let { columns = [], rows = [], caption = '', sort = { key: '', dir: 'desc' }, onsort } = $props();
</script>

<div class="rt-data-table">
	<table>
		{#if caption}<caption class="rt-data-table__caption">{caption}</caption>{/if}
		<thead>
			<tr>
				{#each columns as column, i (column.key)}
					<th
						scope="col"
						class:rt-data-table__lead={i === 0}
						aria-sort={sort.key === column.key
							? sort.dir === 'asc'
								? 'ascending'
								: 'descending'
							: undefined}
					>
						{#if column.sortable && onsort}
							<button type="button" onclick={() => onsort(column.key)}>
								{column.label}
								{#if sort.key === column.key}
									<Icon name={sort.dir === 'asc' ? 'trend-up' : 'trend-down'} size={12} weight="bold" />
								{/if}
							</button>
						{:else}
							{column.label}
						{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr>
					{#each columns as column, i (column.key)}
						{#if i === 0}
							<th scope="row" class="rt-data-table__lead">{row[column.key]}</th>
						{:else}
							<td class:rt-data-table__up={row.tones?.[column.key] === 'up'}>{row[column.key] ?? ''}</td>
						{/if}
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.rt-data-table {
		width: 100%;
		overflow-x: auto;
		font-family: var(--rt-font-family);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	.rt-data-table__caption {
		padding-bottom: var(--rt-space-2);
		color: var(--rt-ink-2);
		text-align: left;
	}
	th,
	td {
		padding: var(--rt-space-2) var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
		white-space: nowrap;
		font-weight: 400;
	}
	th:first-child,
	td:first-child {
		padding-inline-start: 0;
	}
	th:last-child,
	td:last-child {
		padding-inline-end: 0;
	}
	thead th {
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	tbody th {
		font-weight: 600;
	}
	.rt-data-table__lead {
		text-align: left;
	}
	tbody tr:last-child > * {
		border-bottom: 0;
	}
	.rt-data-table__up {
		color: var(--rt-up);
	}
	thead button {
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
	thead button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (hover: hover) {
		tbody tr {
			transition: background-color var(--rt-motion) var(--rt-motion-ease);
		}
		tbody tr:hover {
			background: var(--rt-wash);
		}
	}
</style>

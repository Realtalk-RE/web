<script>
	let { columns = [], rows = [], summary = [] } = $props();
</script>

<table class="rt-statement">
	<thead>
		<tr>
			{#each columns as column (column)}
				<th scope="col">{column}</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each rows as row (row.label)}
			<tr>
				<th scope="row">{row.label}</th>
				{#each columns.slice(1) as column, i (column)}
					<td>{row.values[i] ?? ''}</td>
				{/each}
			</tr>
		{/each}
	</tbody>
	{#if summary.length}
		<tfoot>
			{#each summary as line (line.label)}
				<tr class:rt-statement__strong={line.strong}>
					<th scope="row" colspan={Math.max(columns.length - 1, 1)}>{line.label}</th>
					<td>{line.value}</td>
				</tr>
			{/each}
		</tfoot>
	{/if}
</table>

<style>
	.rt-statement {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	.rt-statement th,
	.rt-statement td {
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
		font-weight: inherit;
	}
	.rt-statement th:first-child,
	.rt-statement th[scope='row'] {
		text-align: left;
	}
	.rt-statement thead th {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-statement tbody th {
		padding-right: var(--rt-space-3);
	}
	.rt-statement tfoot th,
	.rt-statement tfoot td {
		border-bottom: 0;
	}
	.rt-statement__strong th,
	.rt-statement__strong td {
		font-weight: var(--rt-title-weight);
		border-top: 1px solid var(--rt-ink);
	}
	@media (max-width: 767px) {
		.rt-statement {
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
	}
</style>

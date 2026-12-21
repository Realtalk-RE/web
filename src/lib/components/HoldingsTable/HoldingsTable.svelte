<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		caption = 'Holdings',
		nameLabel = 'House',
		columns = [],
		rows = [],
		totals = null,
		loading = false,
		sort = { key: '', dir: 'desc' },
		onsort
	} = $props();

	const LOADING_ROWS = 3;
	const SPARK_WIDTH = 96;
	const SPARK_HEIGHT = 32;
	const SPARK_PAD = 3;

	function sparkPath(points) {
		if (!points || points.length < 2) return '';
		const lo = Math.min(...points);
		const hi = Math.max(...points);
		const coords = points.map((v, i) => [
			(i / (points.length - 1)) * SPARK_WIDTH,
			SPARK_PAD + (1 - (v - lo) / (hi - lo || 1)) * (SPARK_HEIGHT - SPARK_PAD * 2)
		]);
		let d = `M${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
		for (let i = 0; i < coords.length - 1; i++) {
			const p0 = coords[i - 1] ?? coords[i];
			const p1 = coords[i];
			const p2 = coords[i + 1];
			const p3 = coords[i + 2] ?? p2;
			const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
			const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
			d += ` C${[...c1, ...c2, ...p2].map((z) => z.toFixed(1)).join(' ')}`;
		}
		return d;
	}

	const ariaSort = (key) =>
		sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
</script>

{#snippet sortButton(key, label, align)}
	<button
		type="button"
		class="rt-holdings__sort rt-holdings__sort--{align}"
		class:rt-holdings__sort--active={sort.key === key}
		onclick={() => onsort?.(key)}
	>
		{label}
		{#if sort.key === key}
			<span class="rt-holdings__arrow" class:rt-holdings__arrow--asc={sort.dir === 'asc'}>
				<Icon name="chevron-down" size={14} weight="bold" />
			</span>
		{/if}
	</button>
{/snippet}

{#snippet cell(value, label)}
	{#if value?.points}
		<svg
			class="rt-holdings__spark"
			width={SPARK_WIDTH}
			height={SPARK_HEIGHT}
			viewBox="0 0 {SPARK_WIDTH} {SPARK_HEIGHT}"
			preserveAspectRatio="none"
			role="img"
			aria-label={label}
		>
			<path d={sparkPath(value.points)} />
		</svg>
	{:else}
		<span class="rt-holdings__figure" class:rt-holdings__figure--up={value?.tone === 'up'}>
			{value?.text ?? ''}
		</span>
	{/if}
{/snippet}

<div class="rt-holdings">
	<table>
		<caption>{caption}</caption>
		<thead>
			<tr>
				<th scope="col" class="rt-holdings__name" aria-sort={ariaSort('title')}>
					{@render sortButton('title', nameLabel, 'start')}
				</th>
				{#each columns as column (column.key)}
					<th scope="col" aria-sort={column.sortable === false ? undefined : ariaSort(column.key)}>
						{#if column.sortable === false}
							<span class="rt-holdings__plain">{column.label}</span>
						{:else}
							{@render sortButton(column.key, column.label, 'end')}
						{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#if loading}
				{#each { length: LOADING_ROWS }, i (i)}
					<tr>
						<th scope="row" class="rt-holdings__name">
							<span class="rt-holdings__house">
								<Skeleton kind="circle" height="2rem" />
								<span class="rt-holdings__words">
									<b><Skeleton width="7rem" /></b>
									<small><Skeleton width="5rem" /></small>
								</span>
							</span>
						</th>
						{#each columns as column (column.key)}<td><Skeleton width="4rem" /></td>{/each}
					</tr>
				{/each}
			{/if}
			{#each rows as row (row.id ?? row.title)}
				<tr>
					<th scope="row" class="rt-holdings__name">
						<a class="rt-holdings__house" href={row.href ?? '#'}>
							<span class="rt-holdings__thumb"><img src={row.image} alt="" /></span>
							<span class="rt-holdings__words">
								<b>{row.title}</b>
								<span>{row.sub}</span>
							</span>
						</a>
					</th>
					{#each columns as column (column.key)}
						<td>{@render cell(row.cells?.[column.key], `${row.title} ${column.label}`)}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
		{#if loading}
			<tfoot>
				<tr>
					<th scope="row" class="rt-holdings__name">Total</th>
					{#each columns as column (column.key)}<td><Skeleton width="4rem" /></td>{/each}
				</tr>
			</tfoot>
		{:else if totals}
			<tfoot>
				<tr>
					<th scope="row" class="rt-holdings__name">{totals.label ?? 'Total'}</th>
					{#each columns as column (column.key)}
						<td>{@render cell(totals.cells?.[column.key], `Total ${column.label}`)}</td>
					{/each}
				</tr>
			</tfoot>
		{/if}
	</table>
</div>

<style>
	.rt-holdings {
		overflow-x: auto;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}

	table {
		width: 100%;
		min-width: 44rem;
		border-collapse: collapse;
		text-align: start;
	}

	caption {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	thead tr {
		background: var(--rt-wash);
	}
	tbody tr:last-child td,
	tbody tr:last-child th {
		padding-bottom: 0.5rem;
	}
	thead th {
		padding: 0 var(--rt-space-3);
		height: 2rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 400;
		color: var(--rt-ink-2);
		white-space: nowrap;
		text-align: start;
	}
	.rt-holdings__sort {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		height: 2rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
	}
	.rt-holdings__sort--end {
		justify-content: flex-start;
	}
	.rt-holdings__sort--active {
		color: var(--rt-ink);
	}
	.rt-holdings__sort:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-holdings__arrow {
		display: flex;
	}
	.rt-holdings__arrow--asc {
		transform: rotate(180deg);
	}
	.rt-holdings__plain {
		font-weight: 600;
	}

	tbody tr {
		border-top: 1px solid var(--rt-line);
	}
	tfoot tr {
		border-top: 0;
	}
	@media (hover: hover) {
		tbody tr:hover {
			background: var(--rt-wash);
		}
	}
	tbody tr:first-child {
		border-top: 0;
	}

	td {
		padding: var(--rt-space-2) var(--rt-space-3);
	}
	.rt-holdings__name {
		min-width: 9rem;
	}
	tbody th {
		padding: var(--rt-space-2) var(--rt-space-3);
		font-weight: 400;
		text-align: left;
	}
	tfoot th {
		padding: var(--rt-space-3);
		font-weight: 600;
		text-align: left;
	}
	tfoot td {
		padding-block: var(--rt-space-3);
	}

	.rt-holdings__figure {
		font-weight: 600;
	}
	.rt-holdings__figure--up {
		color: var(--rt-up);
	}

	.rt-holdings__house {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		color: inherit;
		text-decoration: none;
	}
	.rt-holdings__house:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-holdings__thumb img {
		display: block;
		flex: none;
		width: 2rem;
		height: 2rem;
		object-fit: cover;
		border-radius: 50%;
	}
	.rt-holdings__words {
		display: flex;
		flex-direction: column;
	}
	.rt-holdings__words b {
		white-space: nowrap;
		font-weight: 600;
	}
	.rt-holdings__words small,
	.rt-holdings__words > span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-holdings__spark {
		display: block;
		width: 5rem;
		height: 1.5rem;
	}
	.rt-holdings__spark path {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>

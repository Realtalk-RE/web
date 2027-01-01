<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { nextSort, sortNote } from '#lib/portfolio/holdings.js';
	import SideScroll from './SideScroll.svelte';

	let {
		title = 'Properties',
		houseLabel = 'Property',
		columns,
		rows = [],
		sort = $bindable(),
		loading = false,
		dense = false,
		house,
		cells,
		foot,
		onopen,
		onmove
	} = $props();

	const LOADING_ROWS = 3;

	const ariaSort = (key) =>
		sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
</script>

{#snippet sorter(key, label)}
	<Button variant="ghost" size="small" onclick={() => (sort = nextSort(sort, key))}>
		{label}
		{#if sort.key === key}
			<span class="table__arrow" class:table__arrow--asc={sort.dir === 'asc'}>
				<Icon name="chevron-down" size={14} weight="bold" />
			</span>
		{/if}
	</Button>
{/snippet}

<div class="table" class:table--dense={dense}>
	<Card padding="1px" plainOnPhone flat>
		<div class="table__title">
			<h3>{title}</h3>
			<span aria-live="polite">{sortNote(sort, columns)}</span>
		</div>
		<SideScroll label="Your properties, scrolls left and right" {onmove}>
			<table>
				<thead>
					<tr>
						<th scope="col" class="table__house" aria-sort={ariaSort('title')}>
							{@render sorter('title', houseLabel)}
						</th>
						{#each columns as column (column.key)}
							<th
								scope="col"
								class:table__tint={column.tint}
								class:table__pin={column.pinned}
								class:table__text={column.words}
								aria-sort={column.fixed ? undefined : ariaSort(column.key)}
							>
								{#if column.fixed}{column.label}{:else}{@render sorter(
										column.key,
										column.label
									)}{/if}
								{#if column.how}<small>{column.how}</small>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#if loading}
						{#each { length: LOADING_ROWS }, i (i)}
							<tr>
								<th scope="row" class="table__house">
									<span class="table__home">
										<Skeleton kind="circle" height="2.5rem" />
										<span class="table__words">
											<b><Skeleton width="6rem" /></b>
											<small><Skeleton width="4rem" /></small>
										</span>
									</span>
								</th>
								{#each columns as column (column.key)}
									<td class:table__tint={column.tint} class:table__pin={column.pinned}
										><Skeleton width="3rem" /></td
									>
								{/each}
							</tr>
						{/each}
					{/if}
					{#each loading ? [] : rows as row (row.id)}
						<tr>
							<th scope="row" class="table__house">
								<Button
									variant="ghost"
									shape="squircle"
									aria-haspopup="dialog"
									aria-label={row.openLabel}
									onclick={() => onopen(row)}
								>
									{#if house}{@render house(row)}{:else}
										<span class="table__home">
											<img src={row.image} alt="" />
											<span class="table__words">
												<b>{row.title}</b>
												<small>{row.sub}</small>
											</span>
										</span>
									{/if}
								</Button>
							</th>
							{@render cells(row)}
						</tr>
					{/each}
				</tbody>
				{@render foot?.()}
			</table>
		</SideScroll>
	</Card>
</div>

<style>
	.table {
		min-width: 0;
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	th,
	.table :global(td),
	.table :global(tfoot th) {
		padding: var(--rt-space-3) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
		font-weight: var(--rt-weight-semibold);
	}
	tbody tr:last-child > :global(*),
	.table :global(tfoot tr > *) {
		border-bottom: 0;
	}
	.table__title {
		display: flex;
		flex-direction: column;
		padding: var(--rt-space-3) var(--rt-space-4);
	}
	.table__title h3 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.table__title span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	thead th {
		min-width: 5.5rem;
		padding-block: var(--rt-space-2);
		border-bottom: 0;
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		vertical-align: top;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	thead small {
		display: block;
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-weight-regular);
		color: var(--rt-ink-2);
		white-space: nowrap;
	}
	.table :global(.table__house) {
		position: sticky;
		z-index: var(--rt-z-raised);
		left: 0;
		min-width: 0;
		padding-left: var(--rt-space-4);
		background: var(--rt-paper);
		text-align: left;
	}
	.table :global(.table__text) {
		text-align: left;
	}
	.table :global(.table__pin) {
		position: sticky;
		z-index: var(--rt-z-raised);
		right: 0;
		border-left: 1px solid var(--rt-line);
		background: var(--rt-paper);
	}
	.table thead .table__pin {
		background: var(--rt-wash);
	}
	.table :global(.side--more .table__pin::before) {
		content: '';
		position: absolute;
		inset-block: 0;
		right: calc(100% + 1px);
		width: var(--rt-space-6);
		background: linear-gradient(to right, transparent, var(--rt-paper));
		pointer-events: none;
	}
	.table :global(.side--more thead .table__pin::before) {
		background: linear-gradient(to right, transparent, var(--rt-wash));
	}
	@media (min-width: 768px) {
		.table :global(.rt-card__content) {
			overflow: clip;
			border-radius: calc(var(--rt-radius-well) - 1px);
			corner-shape: var(--rt-corner-shape);
		}
	}
	.table thead .table__house {
		background: var(--rt-wash);
	}
	thead th :global(.rt-button) {
		height: auto;
		padding: 0;
		font-size: inherit;
		line-height: inherit;
		color: inherit;
	}
	thead th[aria-sort$='ending'] :global(.rt-button) {
		color: var(--rt-ink);
	}
	.table__arrow {
		display: inline-flex;
	}
	.table__arrow--asc {
		transform: rotate(180deg);
	}
	tbody .table__house :global(.rt-button) {
		display: block;
		width: 13rem;
		height: auto;
		padding: 0;
		white-space: normal;
		text-align: left;
	}
	.table__home {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.table__home img {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		object-fit: cover;
	}
	.table__words {
		min-width: 0;
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
	}
	.table__words b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.table__words small {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-regular);
		color: var(--rt-ink-2);
	}
	.table :global(td .rt-button--ghost) {
		height: auto;
		padding: 0;
		font-weight: inherit;
		color: inherit;
		text-decoration: underline;
		text-decoration-style: dotted;
		text-underline-offset: 0.25em;
	}
	.table :global(.table__add) {
		white-space: nowrap;
		display: inline-block;
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.table :global(.table__add:hover) {
		text-decoration: underline;
	}
	.table :global(.table__add:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.table :global(.table__tint) {
		background: color-mix(in srgb, var(--rt-blue) 8%, transparent);
	}
	.table :global(.table__tone--up) {
		color: var(--rt-up);
	}
	.table :global(.table__tone--down) {
		color: var(--rt-error);
	}
	@media (min-width: 1024px) {
		.table--dense table,
		.table--dense .table__words b {
			font-size: var(--rt-paragraph-small-size);
			line-height: var(--rt-paragraph-small-line);
		}
		.table--dense th:not(.table__house),
		.table--dense :global(td) {
			min-width: 0;
			padding-inline: var(--rt-space-2);
		}
		.table--dense :global(.table__house) {
			padding-right: var(--rt-space-2);
		}
		.table--dense tbody .table__house :global(.rt-button) {
			width: 10.75rem;
		}
		.table--dense :global(td .rt-button--ghost) {
			font-size: inherit;
			line-height: inherit;
		}
		.table--dense thead :global(.rt-button) {
			white-space: normal;
			text-align: right;
		}
		.table--dense thead .table__house :global(.rt-button) {
			text-align: left;
		}
	}
	@media (max-width: 767px) {
		.table__title,
		.table :global(.table__house) {
			padding-left: var(--rt-gutter);
		}
		.table :global(.table__house) {
			padding-right: var(--rt-space-2);
		}
		.table__home {
			gap: var(--rt-space-2);
		}
		.table__home img {
			width: 2rem;
			height: 2rem;
		}
		tbody .table__house :global(.rt-button) {
			width: 9rem;
		}
		.table:has(:global(form)) :global(.table__house) {
			position: static;
		}
		.table :global(.table__pin) {
			min-width: 0;
			padding-inline: var(--rt-space-2);
		}
		.table :global(.table__pin svg) {
			width: 3.5rem;
		}
	}
</style>

<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { LENDING_NOTICE, COMPANY_NOTE } from '#lib/companies.js';
	import { RATE_TYPES, asOfLabel, loadRates, pct } from '#lib/rates/rates.js';

	let rates = $state(null);
	let loading = $state(true);

	$effect(() => {
		loadRates().then((r) => {
			rates = r;
			loading = false;
		});
	});
</script>

<Seo
	title="Today's mortgage rates"
	description="The One Brokerage's rates for DSCR, fix and flip, primary residence, investment property and HELOC loans, updated every business day."
/>

<PageSheet
	title="Today’s rates"
	intro="The One Brokerage’s rates, entered every business morning. Every calculator uses them."
>
	{#if !loading && !rates}
		<EmptyState
			icon="percent"
			title="Rates aren’t posted yet"
			note="Check back after 9 AM Pacific."
		/>
	{:else}
		<table class="rates" aria-busy={loading}>
			<thead>
				<tr><th>Loan</th><th>Rate</th><th>Points</th><th>APR</th><th>Change</th></tr>
			</thead>
			<tbody>
				{#if loading}
					{#each RATE_TYPES as type (type.id)}
						<tr>
							<th scope="row">{type.label}</th>
							{#each { length: 4 }, cell (cell)}<td><Skeleton width="3rem" /></td>{/each}
						</tr>
					{/each}
				{/if}
				{#each rates?.rates ?? [] as r (r.id)}
					<tr>
						<th scope="row">{r.label}</th>
						<td>{pct(r.rate)}</td>
						<td>{r.points == null ? '—' : r.points}</td>
						<td>{r.apr == null ? '—' : pct(r.apr)}</td>
						<td>{r.change == null ? '—' : `${r.change > 0 ? '+' : ''}${r.change.toFixed(3)}`}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="rates__fine">
			As of {#if loading}<Skeleton width="6rem" label="Loading rates" />{:else}{asOfLabel(
					rates.asOf
				)}{/if}. Rates change daily and depend on your credit, down payment and property. {COMPANY_NOTE}
			{LENDING_NOTICE}
		</p>
	{/if}
</PageSheet>

<style>
	.rates {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	.rates th,
	.rates td {
		padding: 0.75rem 0.5rem;
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
	}
	.rates th:first-child {
		text-align: left;
	}
	.rates thead th {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		font-weight: var(--rt-meta-weight);
	}
	.rates__fine {
		margin: 1rem 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

<script>
	import { signedUsd, usd } from '#lib/doors/numbers.js';
	import { furnishedFor, waysToRent } from './area.js';
	import { rangeText } from './moves.js';

	let { house, area, best = '' } = $props();

	const ways = $derived(waysToRent(house, furnishedFor(house, area)));
</script>

<div class="ways">
	<table>
		<caption>Three ways to rent this house</caption>
		<thead>
			<tr>
				<th scope="col">Way</th>
				<th scope="col">Rent / mo</th>
				<th scope="col">Cash flow / mo</th>
			</tr>
		</thead>
		<tbody>
			{#each ways as way (way.id)}
				<tr class:ways__best={way.id === best}>
					<th scope="row">{way.name}{way.id === 'long' ? ' (now)' : ''}</th>
					<td>{way.range ? rangeText(way.range) : usd(way.rent)}</td>
					<td>{signedUsd(way.cashFlow)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p>
		Cash flow uses the low end of each range. Check city and HOA rules for short stays before you
		furnish it.
	</p>
</div>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	caption {
		padding-bottom: var(--rt-space-2);
		text-align: left;
		font-weight: var(--rt-weight-semibold);
	}
	th,
	td {
		padding: var(--rt-space-2);
		border-top: 1px solid var(--rt-line);
		text-align: right;
		font-weight: var(--rt-weight-regular);
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.ways__best {
		background: color-mix(in srgb, var(--rt-blue) 14%, transparent);
	}
	.ways__best th,
	.ways__best td {
		font-weight: var(--rt-weight-semibold);
	}
	p {
		margin: 0;
		padding-top: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

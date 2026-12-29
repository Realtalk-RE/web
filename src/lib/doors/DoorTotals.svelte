<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { countOf, signedUsd, totalsFor, usd } from './numbers.js';

	let { houses = [], loading = false } = $props();

	const totals = $derived(totalsFor(houses));
	const leftOut = (n, what, until) =>
		n ? `${countOf(n, 'property is', 'properties are')} left out of ${what} until ${until}.` : '';
	const note = $derived(
		[
			totals.equity + totals.debt > 0
				? `You own ${totals.ownedPercent}% of the value on properties with a balance entered.`
				: '',
			leftOut(totals.noEquity, 'equity', 'the loan balance is added'),
			leftOut(totals.noCashFlow, 'cash flow', 'the missing numbers are added')
		]
			.filter(Boolean)
			.join(' ')
	);
	const figures = $derived([
		{ label: 'Property value', value: usd(totals.value) },
		{ label: 'You owe', value: usd(totals.debt) },
		{ label: 'Cash flow / mo', value: signedUsd(totals.cashFlow) }
	]);
</script>

<section class="totals" aria-label="Portfolio totals">
	<dl>
		<div class="totals__main">
			<dt>Your equity</dt>
			<dd>
				{#if loading}<Skeleton width="10rem" />{:else}{usd(totals.equity)}{/if}
			</dd>
		</div>
		{#each figures as figure (figure.label)}
			<div>
				<dt>{figure.label}</dt>
				<dd>
					{#if loading}<Skeleton width="6rem" />{:else}{figure.value}{/if}
				</dd>
			</div>
		{/each}
	</dl>
	<div class="totals__track" aria-hidden="true">
		<span style:width="{loading ? 0 : totals.ownedPercent}%"></span>
	</div>
	<p>
		{#if loading}<Skeleton width="16rem" />{:else}{note}{/if}
	</p>
</section>

<style>
	.totals {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	dl {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--rt-space-4) var(--rt-space-7);
		margin: 0;
	}
	dt,
	p {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	dd,
	p {
		margin: 0;
	}
	dd {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.totals__main {
		flex: 1 1 auto;
	}
	.totals__main dd {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
	}
	.totals__track {
		overflow: hidden;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.totals__track span {
		display: block;
		height: 100%;
		background: var(--rt-blue);
	}
	@media (max-width: 767px) {
		dl {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--rt-space-4);
		}
		.totals__main {
			grid-column: 1 / -1;
		}
	}
</style>

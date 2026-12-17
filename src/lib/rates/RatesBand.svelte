<script>
	import Ticker from '#lib/components/Ticker/Ticker.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { LENDING_NOTICE } from '#lib/companies.js';
	import { featureOn } from '#lib/features.js';
	import { asOfLabel, loadRates, pct } from './rates.js';

	let rates = $state(null);

	$effect(() => {
		loadRates().then((r) => (rates = r));
	});
</script>

{#if rates}
	<section class="rates-band" aria-label="Today's rates">
		<SectionHead title="Today’s rates" level={2} size="title" />
		<div class="rates-band__row">
			{#each rates.rates as r (r.id)}
				<Ticker
					variant="chip"
					name={r.label}
					value={pct(r.rate)}
					change={r.change == null ? '' : Math.abs(r.change).toFixed(3)}
					up={r.change != null && r.change > 0}
					href={featureOn('rates') ? '/rates' : undefined}
				/>
			{/each}
		</div>
		<p class="rates-band__fine">
			As of {asOfLabel(rates.asOf)}. Rates and points; APR on primary residence and HELOC only.
			{LENDING_NOTICE}
		</p>
	</section>
{/if}

<style>
	.rates-band {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rates-band__row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.rates-band__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

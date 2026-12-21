<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';

	let { address = '', image = '', strategy = '', facts, onreceipt } = $props();

	let broken = $state(false);
	const money = (n) => formatValue(n, 'money');
	const details = $derived(
		facts
			? [
					{ label: 'Price', value: facts.price ? money(facts.price) : '—' },
					{
						label: 'Size',
						value: facts.sqft ? `${facts.sqft.toLocaleString('en-US')} sq ft` : '—'
					},
					{
						label: 'Beds / baths',
						value:
							facts.beds || facts.baths ? `${facts.beds || '—'} bd · ${facts.baths || '—'} ba` : '—'
					},
					{
						label: 'ROI',
						value: facts.roi == null ? 'All cash back' : formatValue(facts.roi, 'percent'),
						tone: facts.roi == null || facts.roi >= 0 ? 'up' : 'down'
					},
					{ label: 'Equity', value: money(facts.equity) },
					{ label: 'Capital invested', value: money(facts.capital) }
				]
			: []
	);
</script>

<article class="snap">
	<header class="snap__head">
		<b class="snap__address">{address || 'This property'}</b>
		{#if strategy}<span class="snap__strategy">{strategy}</span>{/if}
	</header>
	<div class="snap__photo">
		{#if image && !broken}
			<img src={image} alt="Photo of {address}" onerror={() => (broken = true)} />
		{:else}
			<span class="snap__empty"><Icon name="photo" size={28} /> Add a photo</span>
		{/if}
	</div>
	<dl class="snap__details">
		{#each details as d (d.label)}
			<div class="snap__detail">
				<dt>{d.label}</dt>
				<dd class:snap__up={d.tone === 'up'} class:snap__down={d.tone === 'down'}>{d.value}</dd>
			</div>
		{/each}
	</dl>
	{#if facts?.roiLabel && facts.roi != null}
		<span class="snap__note"
			>ROI is {facts.roiLabel.replace('ROI · ', '').toLowerCase()}. Capital invested is down
			payment, closing costs and rehab.</span
		>
	{/if}
	{#if onreceipt}
		<div class="snap__foot">
			<Button variant="tint" size="compact" onclick={onreceipt}
				><Icon name="receipt" size={16} /> Show receipt</Button
			>
		</div>
	{/if}
</article>

<style>
	.snap {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		width: 100%;
		max-width: 22rem;
		border-radius: var(--rt-radius-well);
		background: var(--rt-paper);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			var(--rt-shadow-lift);
		color: var(--rt-ink);
	}
	.snap__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3) var(--rt-space-4);
	}
	.snap__address {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.snap__strategy,
	.snap__note {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.snap__photo {
		aspect-ratio: 16 / 10;
		background: var(--rt-wash);
	}
	.snap__photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.snap__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		height: 100%;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.snap__details {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--rt-space-3) var(--rt-space-2);
		margin: 0;
		padding: var(--rt-space-4);
	}
	.snap__detail {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.snap__detail dt {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.snap__detail dd {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.snap__up {
		color: var(--rt-up);
	}
	.snap__down {
		color: var(--rt-error);
	}
	.snap__note {
		padding: 0 var(--rt-space-4) var(--rt-space-3);
	}
	.snap__foot {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-3) var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
</style>

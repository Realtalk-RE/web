<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';

	let {
		address = '',
		image = '',
		strategy = '',
		facts,
		onreceipt,
		receiptLabel = 'Show receipt',
		emptyPhoto = 'Add a photo',
		onshare,
		actions
	} = $props();

	let broken = $state(false);
	const money = (n) => formatValue(n, 'money');
	const details = $derived(
		facts
			? [
					{ label: 'Price', value: facts.price ? money(facts.price) : '—', big: true },
					{
						label: 'ROI',
						value:
							facts.roi === undefined
								? '—'
								: facts.roi === null
									? 'All cash back'
									: formatValue(facts.roi, 'percent'),
						tone:
							facts.roi === undefined ? '' : facts.roi === null || facts.roi >= 0 ? 'up' : 'down',
						big: true
					},
					{
						label: 'Equity',
						value: facts.equity === undefined ? '—' : money(facts.equity),
						tone: facts.equity === undefined ? '' : facts.equity >= 0 ? 'up' : 'down',
						big: true
					},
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
						label: 'Capital invested',
						value: facts.capital === undefined ? '—' : money(facts.capital)
					}
				]
			: []
	);
</script>

<article class="snap">
	<div class="snap__photo">
		{#if image && !broken}
			<img src={image} alt="Photo of {address}" onerror={() => (broken = true)} />
		{:else}
			<span class="snap__empty"><Icon name="photo" size={28} /> {emptyPhoto}</span>
		{/if}
		<header class="snap__head">
			<b class="snap__address">{address || 'This property'}</b>
			{#if strategy}<span class="snap__strategy">{strategy}</span>{/if}
		</header>
	</div>
	<dl class="snap__details snap__details--big">
		{#each details.filter((d) => d.big) as d (d.label)}
			<div class="snap__detail">
				<dt>{d.label}</dt>
				<dd class:snap__up={d.tone === 'up'} class:snap__down={d.tone === 'down'}>{d.value}</dd>
			</div>
		{/each}
	</dl>
	<dl class="snap__details snap__details--small">
		{#each details.filter((d) => !d.big) as d (d.label)}
			<div class="snap__detail">
				<dt>{d.label}</dt>
				<dd class:snap__up={d.tone === 'up'} class:snap__down={d.tone === 'down'}>{d.value}</dd>
			</div>
		{/each}
	</dl>
	{#if onreceipt || onshare || actions}
		<div class="snap__foot">
			{#if onreceipt}
				<Button variant="link" size="compact" onclick={onreceipt}
					><Icon name="receipt" size={20} /> {receiptLabel}</Button
				>
			{/if}
			{#if onshare}
				<Button variant="link" size="compact" onclick={onshare}
					><Icon name="share" size={20} /> Share</Button
				>
			{/if}
			{@render actions?.()}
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
		position: absolute;
		inset: 0 0 auto;
		background: linear-gradient(color-mix(in srgb, var(--rt-ink) 70%, transparent), transparent);
		color: var(--rt-paper);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3) var(--rt-space-4) var(--rt-space-7);
	}
	.snap__address {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.snap__strategy {
		color: color-mix(in srgb, var(--rt-paper) 85%, transparent);
	}
	.snap__strategy {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.snap__photo {
		position: relative;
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
	.snap__details--big {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding-bottom: var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
	}
	.snap__details--small {
		padding-top: var(--rt-space-3);
	}
	.snap__details--big .snap__detail dt {
		font-weight: var(--rt-weight-semibold);
	}
	.snap__details--big .snap__detail dd {
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
		font-weight: var(--rt-weight-semibold);
		white-space: nowrap;
		overflow-wrap: normal;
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
	.snap__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-1) var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.snap__foot :global(.rt-button) {
		color: var(--rt-blue-text);
	}
</style>

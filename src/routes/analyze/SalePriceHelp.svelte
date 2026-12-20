<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { money } from '#lib/components/Calculator/cashFlow.js';
	import { zipFrom } from '#lib/calculators/hudRent.js';
	import {
		compsEstimate,
		livingSqft,
		zillowEstimate,
		zipEstimate
	} from '#lib/calculators/salePrice.js';
	import DealPrompt from './DealPrompt.svelte';

	let { values = $bindable(), address = '', key = 'arv' } = $props();

	const MAX_COMPS = 6;
	let zipPrice = $state(null);
	let comps = $state([]);
	let showComps = $state(false);

	const zip = $derived(zipFrom(address) || (/^\d{5}$/.test(values.zip ?? '') ? values.zip : ''));
	const sqft = $derived(livingSqft(values));
	const fromZip = $derived(zipEstimate(zipPrice, values));
	const fromComps = $derived(compsEstimate(comps, values));
	const fromZillow = $derived(zillowEstimate(zipPrice, values));
	const bedsLabel = $derived(
		fromZillow?.beds ? `${fromZillow.beds}${fromZillow.bedsPlus ? '+' : ''}-bedroom` : ''
	);

	$effect(() => {
		const wanted = zip;
		zipPrice = null;
		if (!wanted) return;
		fetch(`/api/v1/research/zip-price/${wanted}`)
			.then((res) => (res.ok ? res.json() : null))
			.then((body) => {
				if (wanted === zip) zipPrice = body?.price ?? null;
			})
			.catch(() => {});
	});

	const use = (amount) => (values = { ...values, [key]: String(amount) });

	function openComps() {
		showComps = true;
		if (!comps.length) comps = [{ price: '', sqft: '' }];
	}

	const addComp = () => (comps = [...comps, { price: '', sqft: '' }]);
	const removeComp = (i) => (comps = comps.filter((_, at) => at !== i));
	const place = $derived(
		zipPrice?.place
			? zipPrice.place
					.replace(/\b\w/g, (c) => c.toUpperCase())
					.replace(/, (\w\w)$/i, (m) => m.toUpperCase())
			: zip
	);
</script>

<div class="sale-help">
	{#if fromZip}
		<DealPrompt
			icon="pin"
			title="Homes for sale in {zip} ask about {money(fromZip.value)} for this size"
			note="{money(
				zipPrice.perSqft
			)} a square foot across {zipPrice.listings} listings in {place} ({zipPrice.as_of}), times {Math.round(
				sqft
			).toLocaleString(
				'en-US'
			)} sq ft. Asking prices run above sale prices, and a finished flip sells above the average, so check it against your comps."
			label="Use {money(fromZip.value)}"
			onclick={() => use(fromZip.value)}
		/>
	{:else if !zip}
		<p class="sale-help__note">Add the address to see what homes ask in its zip code.</p>
	{:else if !sqft && zipPrice?.perSqft}
		<p class="sale-help__note">Add the square footage to estimate the sale price.</p>
	{/if}

	{#if fromZillow?.top}
		<DealPrompt
			icon="home"
			title="The nicer homes in {zip} are worth about {money(fromZillow.top)}"
			note="Zillow’s typical value for the top third of homes in {place} ({fromZillow.as_of}), a guide to what a finished flip can sell for.{fromZillow.byBeds
				? ` A typical ${bedsLabel} there is worth about ${money(fromZillow.byBeds)}.`
				: ''}"
			label="Use {money(fromZillow.top)}"
			onclick={() => use(fromZillow.top)}
		/>
	{:else if fromZillow?.byBeds}
		<DealPrompt
			icon="home"
			title="A typical {bedsLabel} in {zip} is worth about {money(fromZillow.byBeds)}"
			note="Zillow’s typical value for homes with this many bedrooms in {place} ({fromZillow.as_of})."
			label="Use {money(fromZillow.byBeds)}"
			onclick={() => use(fromZillow.byBeds)}
		/>
	{/if}

	{#if !showComps}
		<div>
			<Button variant="tint" size="compact" onclick={openComps}>Price it from your comps</Button>
		</div>
	{:else}
		<section class="sale-help__comps" aria-label="Your comps">
			<p class="sale-help__note">
				Add homes like this one that sold nearby in the last 6 months. Find them on Zillow, Redfin
				or your county records.
			</p>
			{#each comps as comp, i (i)}
				<div class="sale-help__comp">
					<Input label="Sold for" inputmode="numeric" bind:value={comp.price} />
					<Input label="Sq ft" inputmode="numeric" bind:value={comp.sqft} />
					<Button variant="ghost" size="compact" onclick={() => removeComp(i)}>Remove</Button>
				</div>
			{/each}
			{#if comps.length < MAX_COMPS}
				<div><Button variant="ghost" size="compact" onclick={addComp}>Add a comp</Button></div>
			{/if}
			{#if fromComps}
				<DealPrompt
					icon="home"
					title="Your comps point to about {money(fromComps.value)}"
					note="{money(fromComps.low)} to {money(fromComps.high)}: the middle {money(
						fromComps.perSqft
					)} a square foot of {fromComps.count} {fromComps.count === 1
						? 'sale'
						: 'sales'}, times {Math.round(sqft).toLocaleString('en-US')} sq ft."
					label="Use {money(fromComps.value)}"
					strong
					onclick={() => use(fromComps.value)}
				/>
			{:else if !sqft}
				<p class="sale-help__note">Add this home’s square footage to compare it.</p>
			{/if}
		</section>
	{/if}
</div>

<style>
	.sale-help {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.sale-help__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.sale-help__comps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.sale-help__comp {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--rt-space-2);
	}
</style>

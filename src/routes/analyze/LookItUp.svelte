<script>
	import { untrack } from 'svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { fetchHudRent, zipFrom } from '#lib/calculators/hudRent.js';
	import { fetchLaborCost } from '#lib/calculators/laborCost.js';
	import { listPrices } from '#lib/landlord/data.js';
	import {
		PRICES,
		MATERIAL_PRICES_DATE,
		MATERIAL_PRICES_STORE
	} from '#lib/calculators/rehabMaterials.js';

	/** The "Look it up" tab on /analyze: numbers by ZIP, and the store prices the rehab uses. */
	let { property = null } = $props();

	// Starts from the property's ZIP when the tab opens; after that the box is the visitor's.
	let zip = $state(untrack(() => zipFrom(property?.address)));
	let hud = $state(null);
	let labor = $state(null);
	let paid = $state(null);
	let looking = $state(false);
	let filter = $state('');

	const ready = $derived(/^\d{5}$/.test(zip.trim()) ? zip.trim() : '');
	const BEDS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms'];
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const cents = (n) =>
		`$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

	// Look both up as soon as the box holds five digits.
	$effect(() => {
		const z = ready;
		if (!z) {
			hud = labor = paid = null;
			return;
		}
		let live = true;
		looking = true;
		Promise.all([fetchHudRent(z), fetchLaborCost(z), listPrices(z)]).then(([h, l, m]) => {
			if (!live) return;
			hud = h ? { ...h, zip: z } : { zip: z, missing: true };
			labor = l ? { ...l, zip: z } : { zip: z, missing: true };
			paid = { ...m, zip: z };
			looking = false;
		});
		return () => {
			live = false;
		};
	});

	const words = $derived(filter.trim().toLowerCase().split(/\s+/).filter(Boolean));
	const prices = $derived(
		Object.values(PRICES)
			.filter((p) => words.every((w) => p.name.toLowerCase().includes(w)))
			.sort((a, b) => a.name.localeCompare(b.name))
	);
</script>

<section class="lookup" aria-labelledby="lookup-zip">
	<div id="lookup-zip"><SectionHead title="Look up a ZIP code" /></div>
	<p class="lookup__note">
		What HUD pays for a Section 8 rental there, and what contractors earn there compared with the
		rest of the country.
	</p>
	<div class="lookup__zip">
		<Input label="ZIP code" placeholder="44102" bind:value={zip} inputmode="numeric" />
	</div>

	{#if ready}
		<div class="lookup__cards">
			<Card>
				<div class="lookup__card">
					<h3>HUD fair market rent</h3>
					{#if looking && hud?.zip !== ready}
						<p class="lookup__note">Looking up {ready}…</p>
					{:else if hud?.missing}
						<p class="lookup__note">
							HUD has no fair market rent for {ready}. Check your housing authority’s website.
						</p>
					{:else if hud}
						<FigureList figures={hud.rents.map((r, i) => ({ label: BEDS[i], value: money(r) }))} />
						<p class="lookup__note">
							A month, from HUD’s {hud.year} Small Area Fair Market Rents · {hud.area}
						</p>
						<Button variant="tint" size="compact" href="/analyze/section-8-cash-flow?zip={ready}">
							Run a Section 8 deal here
						</Button>
					{/if}
				</div>
			</Card>
			<Card>
				<div class="lookup__card">
					<h3>Contractor pay</h3>
					{#if looking && labor?.zip !== ready}
						<p class="lookup__note">Looking up {ready}…</p>
					{:else if labor?.missing}
						<p class="lookup__note">
							We don’t have contractor pay for {ready} yet. Rehab estimates there use the national average.
						</p>
					{:else if labor}
						<p class="lookup__big">{labor.index}%</p>
						<p class="lookup__note">
							of the national average for the trades a rehab uses (carpenters, painters, plumbers,
							electricians and more) · Bureau of Labor Statistics, May {labor.year} · {labor.area}
						</p>
						<Button
							variant="tint"
							size="compact"
							href="/analyze/rehab?zip={ready}&labor={labor.index}"
						>
							Price a rehab here
						</Button>
					{/if}
				</div>
			</Card>
			<Card>
				<div class="lookup__card">
					<h3>What members paid</h3>
					{#if looking && paid?.zip !== ready}
						<p class="lookup__note">Looking up {ready}…</p>
					{:else if paid?.prices.length}
						<FigureList
							figures={paid.prices.map((p) => ({
								label: p.label,
								value: `${money(p.median)} (${money(p.low)}–${money(p.high)})`
							}))}
						/>
						<p class="lookup__note">{paid.source}</p>
					{:else}
						<p class="lookup__note">
							No member prices for {ready} yet. A price shows once three members there report it.
						</p>
					{/if}
					<Button variant="tint" size="compact" href="/prices">Add what you paid</Button>
				</div>
			</Card>
		</div>
	{/if}
</section>

<section class="lookup" aria-labelledby="lookup-prices">
	<div id="lookup-prices"><SectionHead title="Materials prices" /></div>
	<p class="lookup__note">
		The {Object.keys(PRICES).length} products the Rehab estimator prices from, checked at {MATERIAL_PRICES_STORE}
		on {MATERIAL_PRICES_DATE}. Prices near you may differ.
	</p>
	<Input kind="search" placeholder="Filter, like “paint” or “tile”" bind:value={filter} />
	{#if prices.length}
		<Card>
			<FigureList figures={prices.map((p) => ({ label: p.name, value: cents(p.price) }))} />
		</Card>
	{:else}
		<p class="lookup__note">Nothing matches “{filter}”.</p>
	{/if}
</section>

<style>
	.lookup {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.lookup__zip {
		max-width: 16rem;
	}
	.lookup__cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}
	.lookup__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}
	.lookup__card :global(.rt-figure-list) {
		width: 100%;
	}
	.lookup__card h3 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.lookup__big {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-display-weight);
		color: var(--rt-blue-text);
	}
	.lookup__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	@media (max-width: 767px) {
		.lookup__cards {
			grid-template-columns: minmax(0, 1fr);
		}
		.lookup__zip {
			max-width: none;
		}
	}
</style>

<script>
	import { page } from '$app/state';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Stat from '#lib/components/Stat/Stat.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { fetchHudRent } from '#lib/calculators/hudRent.js';
	import { fetchLaborCost } from '#lib/calculators/laborCost.js';
	import { listPrices } from '#lib/landlord/data.js';
	import {
		PRICES,
		MATERIAL_PRICES_DATE,
		MATERIAL_PRICES_STORE
	} from '#lib/calculators/rehabMaterials.js';
	import PropertyTabs from '../PropertyTabs.svelte';

	const BEDS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms'];
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const cents = (n) =>
		`$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

	let zip = $state(page.url.searchParams.get('zip') ?? '');
	let hud = $state(null);
	let labor = $state(null);
	let paid = $state(null);
	let looking = $state(false);
	let filter = $state('');

	const ready = $derived(/^\d{5}$/.test(zip.trim()) ? zip.trim() : '');
	const words = $derived(filter.trim().toLowerCase().split(/\s+/).filter(Boolean));
	const prices = $derived(
		Object.values(PRICES)
			.filter((p) => words.every((w) => p.name.toLowerCase().includes(w)))
			.sort((a, b) => a.name.localeCompare(b.name))
	);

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
</script>

<Seo
	title="Look up a ZIP code"
	description="What HUD pays for a Section 8 rental, what contractors earn, and what members paid, by ZIP code."
/>

<PageSheet
	title="Look it up"
	intro="Numbers by ZIP code, and the store prices the rehab estimator uses."
>
	<div class="lookup">
		<PropertyTabs active="look-it-up" />

		<section class="lookup__section" aria-labelledby="lookup-zip">
			<div id="lookup-zip"><SectionHead title="Look up a ZIP code" level={2} /></div>
			<p class="lookup__note">
				What HUD pays for a Section 8 rental there, and what contractors earn there compared with
				the rest of the country.
			</p>
			<div class="lookup__zip">
				<Input label="ZIP code" placeholder="44102" bind:value={zip} inputmode="numeric" />
			</div>

			{#if ready}
				<div class="lookup__cards">
					<Card padding="var(--rt-space-4)">
						<div class="lookup__card">
							<h3>HUD fair market rent</h3>
							{#if looking && hud?.zip !== ready}
								<p class="lookup__note">Looking up {ready}…</p>
							{:else if hud?.missing}
								<p class="lookup__note">
									HUD has no fair market rent for {ready}. Check your housing authority’s website.
								</p>
							{:else if hud}
								<FigureList
									figures={hud.rents.map((r, i) => ({ label: BEDS[i], value: money(r) }))}
								/>
								<p class="lookup__note">
									A month, from HUD’s {hud.year} Small Area Fair Market Rents · {hud.area}
								</p>
								<Button
									variant="tint"
									size="compact"
									href="/analyze/section-8-cash-flow?zip={ready}"
								>
									Run a Section 8 deal here
								</Button>
							{/if}
						</div>
					</Card>
					<Card padding="var(--rt-space-4)">
						<div class="lookup__card">
							<h3>Contractor pay</h3>
							{#if looking && labor?.zip !== ready}
								<p class="lookup__note">Looking up {ready}…</p>
							{:else if labor?.missing}
								<p class="lookup__note">
									We don’t have contractor pay for {ready} yet. Rehab estimates there use the national
									average.
								</p>
							{:else if labor}
								<Stat value="{labor.index}%" />
								<p class="lookup__note">
									of the national average for the trades a rehab uses (carpenters, painters,
									plumbers, electricians and more) · Bureau of Labor Statistics, May {labor.year} ·
									{labor.area}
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
					<Card padding="var(--rt-space-4)">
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

		<section class="lookup__section" aria-labelledby="lookup-prices">
			<div id="lookup-prices"><SectionHead title="Materials prices" level={2} /></div>
			<p class="lookup__note">
				The {Object.keys(PRICES).length} products the Rehab estimator prices from, checked at {MATERIAL_PRICES_STORE}
				on {MATERIAL_PRICES_DATE}. Prices near you may differ.
			</p>
			<Input kind="search" placeholder="Filter, like “paint” or “tile”" bind:value={filter} />
			{#if prices.length}
				<Card padding="var(--rt-space-4)">
					<FigureList figures={prices.map((p) => ({ label: p.name, value: cents(p.price) }))} />
				</Card>
			{:else}
				<p class="lookup__note">Nothing matches “{filter}”.</p>
			{/if}
		</section>
	</div>
</PageSheet>

<style>
	.lookup {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.lookup__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.lookup__zip {
		max-width: 16rem;
	}
	.lookup__cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: var(--rt-space-4);
	}
	.lookup__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
	.lookup__card h3 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
	}
	.lookup__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

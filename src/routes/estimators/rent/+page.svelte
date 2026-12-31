<script>
	import { useClerkContext } from 'svelte-clerk';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Stat from '#lib/components/Stat/Stat.svelte';
	import { zipFrom } from '#lib/calculators/hudRent.js';
	import { lookupProperty } from '#lib/listings/data.js';
	import EstimatorTabs from '#lib/estimators/EstimatorTabs.svelte';
	import { areaEstimate, fetchAreaRent, sizeFrom, typicalSize } from '#lib/estimators/areaRent.js';

	const BEDS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5 bedrooms'];
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const monthName = (month) =>
		new Date(`${month}-15T12:00:00`).toLocaleDateString('en-US', {
			month: 'long',
			year: 'numeric'
		});
	const ctx = useClerkContext();

	let place = $state('');
	let beds = $state(BEDS[3]);
	let typedSize = $state('');
	let looking = $state(false);
	let area = $state.raw(null);
	let home = $state.raw(null);
	let note = $state('');
	let sizeChecked = $state(false);

	const signedIn = $derived(!!ctx.auth.userId);
	const bedCount = $derived(BEDS.indexOf(beds));
	const sqft = $derived(sizeFrom(typedSize));
	const sizeError = $derived(
		sizeChecked && typedSize.trim() && !sqft ? 'Type the size in square feet, like 1,400.' : ''
	);
	const typical = $derived(areaEstimate(area, bedCount, sqft));
	const size = $derived(
		beds.toLowerCase() + (sqft ? `, ${sqft.toLocaleString('en-US')} sq ft` : '')
	);
	const best = $derived(home?.rent || typical?.rent || 0);
	const dealHref = $derived(best ? `/analyze/cash-flow?rent=${Math.round(best)}` : '');
	const range = $derived(typical ? `${money(typical.low)} to ${money(typical.high)}` : '');
	const figures = $derived.by(() => {
		if (!typical) return [];
		if (!home) return [{ label: 'Low to high', value: range }];
		return [
			{ label: `Typical ${size} in ${area.zip}`, value: money(typical.rent) },
			{ label: 'Low to high in the area', value: range }
		];
	});
	const source = $derived.by(() => {
		if (!area) return '';
		return area.zillow_as_of
			? `Zillow, ${monthName(area.zillow_as_of)} · HUD ${area.hud_year} · U.S. Census`
			: `HUD ${area.hud_year}. Includes utilities.`;
	});

	async function look(event) {
		event.preventDefault();
		sizeChecked = true;
		if (looking || (typedSize.trim() && !sqft)) return;
		const asked = place.trim();
		const zip = zipFrom(asked);
		area = home = null;
		note = '';
		if (!zip) {
			note = 'Add the 5-digit ZIP code so we can look it up.';
			return;
		}
		looking = true;
		const hasStreet = asked !== zip;
		let failed = false;
		const [rents, found] = await Promise.all([
			fetchAreaRent(zip).catch(() => {
				failed = true;
				return null;
			}),
			hasStreet && signedIn ? lookupProperty(asked).catch(() => null) : null
		]);
		looking = false;
		area = rents?.rents ? rents : null;
		if (found?.rentEstimate) home = { rent: found.rentEstimate, beds: found.bedrooms };
		if (home) return;
		if (failed) note = 'We couldn’t look that up. Try again.';
		else if (!rents) note = `We don’t have rents for ${zip}. Check the ZIP code.`;
		else if (!area) note = `Rents in ${zip} vary too much for us to give a fair estimate.`;
		else if (hasStreet && !signedIn)
			note = 'This is for the whole ZIP code. Sign in and we’ll check for this exact address too.';
		else if (hasStreet)
			note = 'We don’t have a rent for this exact address yet, so this is for the ZIP code.';
	}
</script>

<Seo
	title="Rent estimator"
	description="Estimate what a home rents for from its address or ZIP code and its bedrooms."
/>

<main class="rent-page with-estimators">
	<EstimatorTabs active="rent" />
	<div class="rent">
		<header class="rent__head">
			<SectionHead title="Rent estimator" level={1} size="display" />
			<p>
				What a home could rent for each month. Type the address, bedrooms and square footage and
				we’ll find the rent.
			</p>
		</header>
		<section class="rent__section" aria-labelledby="rent-place">
			<div id="rent-place"><SectionHead title="Where’s the rental?" level={2} /></div>
			<form class="rent__form" onsubmit={look}>
				<div class="rent__place">
					<Input label="Address with ZIP, or just a ZIP code" bind:value={place} />
				</div>
				<div class="rent__beds"><Select label="Bedrooms" options={BEDS} bind:value={beds} /></div>
				<div class="rent__size">
					<Input
						label="Square footage"
						inputmode="numeric"
						placeholder={typicalSize(bedCount).toLocaleString('en-US')}
						error={sizeError}
						bind:value={typedSize}
					/>
				</div>
				<Button type="submit" size="compact" disabled={looking}
					>{looking ? 'Looking…' : 'Estimate rent'}</Button
				>
			</form>
			{#if note}<p class="rent__note" role="status">{note}</p>{/if}
			{#if best}
				<Card padding="1rem">
					<div class="rent__card" role="status">
						<Stat
							label={home ? 'This address' : `Area estimate, ${size} in ${area.zip}`}
							value={money(best)}
							unit="/mo"
						/>
						{#if figures.length}<FigureList {figures} />{/if}
						<p class="rent__note">
							{#if home}
								From similar rentals nearby{home.beds ? `, as a ${home.beds} bedroom` : ''} · RentCast
							{:else}
								{sqft
									? 'Adjusted for the square footage.'
									: `Based on about ${typicalSize(bedCount).toLocaleString('en-US')} sq ft. Add the square footage to adjust it.`}
								About half of rentals like this fall in that range. Condition and the street can move
								it.
							{/if}
						</p>
						{#if typical}<p class="rent__note">Area rents: {source}</p>{/if}
					</div>
				</Card>
			{/if}
		</section>

		{#if best}
			<div>
				<Button variant="tint" size="small" href={dealHref}>Use {money(best)} in Cash flow</Button>
			</div>
		{/if}
	</div>
</main>

<style>
	.rent-page {
		--rt-bleed: var(--rt-gutter);
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rent-page .rent {
		margin: var(--rt-space-6) auto 0;
	}
	.rent__head p {
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		max-width: var(--rt-width-read);
		color: var(--rt-ink-2);
	}
	.rent {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		max-width: 76rem;
	}
	.rent__section {
		max-width: var(--rt-width-read);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.rent__form {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
	.rent__place {
		flex: 1 1 100%;
		min-width: 0;
	}
	.rent__beds,
	.rent__size {
		flex: 1 1 9rem;
		min-width: 0;
	}
	.rent__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.rent__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (max-width: 767px) {
		.rent-page {
			--rt-bleed: var(--rt-gutter);
			--rt-display-size: var(--rt-h4-size);
			--rt-display-line: var(--rt-h4-line);
			--rt-display-tracking: var(--rt-h4-tracking);
			--rt-title-size: var(--rt-h6-size);
			--rt-title-line: var(--rt-h6-line);
			--rt-title-tracking: var(--rt-h6-tracking);
			--rt-body-size: var(--rt-paragraph-small-size);
			--rt-body-line: var(--rt-paragraph-small-line);
			--rt-body-tracking: var(--rt-paragraph-small-tracking);
			padding-top: var(--rt-space-2);
		}
		.rent-page .rent {
			gap: var(--rt-space-5);
			margin-top: var(--rt-space-5);
		}
	}
</style>

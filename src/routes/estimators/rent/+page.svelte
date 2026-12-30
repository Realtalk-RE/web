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
	import { fetchHudRent, rentFor, zipFrom } from '#lib/calculators/hudRent.js';
	import { lookupProperty } from '#lib/listings/data.js';
	import EstimatorTabs from '#lib/estimators/EstimatorTabs.svelte';
	import { FEWEST_RENTALS, rentSummary, withRoom } from '#lib/estimators/rent.js';

	const BEDS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5 bedrooms'];
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const ctx = useClerkContext();

	let place = $state('');
	let beds = $state(BEDS[3]);
	let typed = $state(['', '', '']);
	let looking = $state(false);
	let hud = $state.raw(null);
	let nearby = $state.raw(null);
	let note = $state('');

	const signedIn = $derived(!!ctx.auth.userId);
	const summary = $derived(rentSummary(typed));
	const hudRent = $derived(hud ? rentFor(hud.rents, BEDS.indexOf(beds)) : 0);
	const best = $derived(summary?.median || nearby?.rent || hudRent);
	const dealHref = $derived(best ? `/analyze/cash-flow?rent=${Math.round(best)}` : '');

	function addRoom() {
		typed = withRoom(typed);
	}

	async function look(event) {
		event.preventDefault();
		if (looking) return;
		const asked = place.trim();
		const zip = zipFrom(asked);
		hud = nearby = null;
		note = '';
		if (!zip) {
			note = 'Add the 5-digit ZIP code so we can look it up.';
			return;
		}
		looking = true;
		const hasStreet = asked !== zip;
		const [area, home] = await Promise.all([
			fetchHudRent(zip),
			hasStreet && signedIn ? lookupProperty(asked).catch(() => null) : null
		]);
		looking = false;
		hud = area;
		if (home?.rentEstimate) nearby = { rent: home.rentEstimate, beds: home.bedrooms };
		if (hasStreet && !signedIn) note = 'Sign in to check for an estimate for this exact address.';
		else if (hasStreet && !nearby) note = 'We don’t have an estimate for this exact address yet.';
		else if (!area) note = `HUD has no rent for ${zip}. Add rentals you’ve found below.`;
	}
</script>

<Seo
	title="Rent estimator"
	description="Estimate what a home rents for from its address, its ZIP code and similar rentals nearby."
/>

<main class="rent-page">
	<EstimatorTabs active="rent" />
	<div class="rent">
		<header class="rent__head">
			<SectionHead title="Rent estimator" level={1} size="display" />
			<p>
				What a home could rent for each month, from its address, its ZIP code and similar rentals
				nearby.
			</p>
		</header>
		<section class="rent__section" aria-labelledby="rent-place">
			<div id="rent-place"><SectionHead title="Where’s the rental?" level={2} /></div>
			<form class="rent__form" onsubmit={look}>
				<div class="rent__place">
					<Input label="Address with ZIP, or just a ZIP code" bind:value={place} />
				</div>
				<div class="rent__beds"><Select label="Bedrooms" options={BEDS} bind:value={beds} /></div>
				<Button type="submit" size="compact" disabled={looking}
					>{looking ? 'Looking…' : 'Estimate rent'}</Button
				>
			</form>
			{#if note}<p class="rent__note" role="status">{note}</p>{/if}
			{#if nearby || hudRent}
				<div class="rent__cards">
					{#if nearby}
						<Card padding="1rem">
							<div class="rent__card">
								<Stat label="This address" value={money(nearby.rent)} unit="/mo" />
								<p class="rent__note">
									From similar rentals nearby{nearby.beds ? `, as a ${nearby.beds} bedroom` : ''} · RentCast
								</p>
							</div>
						</Card>
					{/if}
					{#if hudRent}
						<Card padding="1rem">
							<div class="rent__card">
								<Stat label="HUD rent, {beds}" value={money(hudRent)} unit="/mo" />
								<p class="rent__note">
									A starting point, not a market price. It includes utilities and is usually set
									below the middle of the market · HUD {hud.year}, {hud.area}
								</p>
							</div>
						</Card>
					{/if}
				</div>
			{/if}
		</section>

		<section class="rent__section" aria-labelledby="rent-similar">
			<div id="rent-similar"><SectionHead title="Similar rentals you’ve found" level={2} /></div>
			<p class="rent__note">
				Type the monthly rent for at least {FEWEST_RENTALS} rentals close by, with the same bedrooms and
				about the same size and condition.
			</p>
			<div class="rent__typed">
				{#each typed, i (i)}
					<Input
						label="Rental {i + 1}, a month"
						inputmode="numeric"
						bind:value={() => typed[i], (value) => ((typed[i] = value), addRoom())}
					/>
				{/each}
			</div>
			{#if summary}
				<Card padding="1rem">
					<div class="rent__card" role="status">
						<Stat label="Your rent estimate" value={money(summary.median)} unit="/mo" />
						<FigureList
							figures={[
								{ label: 'Average', value: money(summary.average) },
								{
									label: 'Middle half of the rents',
									value: `${money(summary.low)} to ${money(summary.high)}`
								},
								{ label: 'Rentals counted', value: String(summary.count) }
							]}
						/>
						<p class="rent__note">
							The estimate is the middle rent, so one very high or low rental can’t skew it.
						</p>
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
		align-items: center;
		gap: var(--rt-space-3);
	}
	.rent__place {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.rent__beds {
		flex: 0 1 11rem;
	}
	.rent__cards,
	.rent__typed {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr));
		gap: var(--rt-space-3);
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

<script>
	import { MediaQuery } from 'svelte/reactivity';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import HelpPrompt from '#lib/HelpPrompt.svelte';
	import HouseRing from './HouseRing.svelte';
	import MathRows from './MathRows.svelte';
	import OptionDetail from './OptionDetail.svelte';
	import { OWNERSHIP_ADVISORY } from '#lib/companies.js';
	import { assetName, assetOf } from '#lib/doors/assets.js';
	import { OPTIMIZE_LIST, editLink } from '#lib/doors/links.js';
	import { countOf, debtOf, isKnown, percent, signedUsd, toneOf, usd } from '#lib/doors/numbers.js';
	import { COACHING, advisorsFor } from './advisors.js';
	import { furnishedFor } from './area.js';
	import { FINE_PRINT, FURNISHED_SOURCES } from './assumptions.js';
	import {
		GOALS,
		TIERS,
		bestOf,
		cashText,
		checkedAndFine,
		fewOptions,
		isOption,
		rangeText,
		tierOf
	} from './moves.js';
	import { datesOf, pointsOf, signsOf, sizeOf, whatIsMissing } from './review.js';

	let {
		houses = [],
		index = 0,
		moves = [],
		area,
		rate,
		goal,
		plan = [],
		loading = false,
		ongoal,
		ontoggle,
		onunitrent,
		onpick
	} = $props();

	const LOADING_BULLETS = [0, 1, 2, 3];
	const FACT_LABELS = ['Property value', 'You owe'];

	const narrow = new MediaQuery('max-width: 860px');
	const picks = $state({});

	const house = $derived(houses[index]);
	const known = $derived(isKnown(house));
	const missing = $derived(whatIsMissing(house));
	const points = $derived(known ? pointsOf(house) : null);
	const mine = $derived(moves.filter((move) => move.houseId === house.id));
	const options = $derived(mine.filter(isOption));
	const watch = $derived(mine.filter((move) => !isOption(move)));
	const best = $derived(options.length > 1 ? bestOf(options, goal) : null);
	const chosen = $derived(options.find((move) => move.id === picks[house.id]) ?? options[0]);
	const tiers = $derived(
		TIERS.map((name, tier) => ({
			name,
			list: options.filter((move) => tierOf(move) === tier)
		})).filter(({ list }) => list.length)
	);
	const ranked = $derived(tiers.flatMap(({ list }) => list));
	const furnished = $derived(known ? furnishedFor(house, area) : null);
	const fine = $derived(known ? checkedAndFine(house, mine, area, rate) : []);
	const use = $derived(assetOf(house));
	const advisors = $derived(known ? advisorsFor(mine, house) : []);
	const dates = $derived(datesOf(house));
	const next = $derived(houses.length > 1 ? (index + 1) % houses.length : null);
	const bullets = $derived(
		points
			? [
					{ value: signedUsd(points.cashFlow), label: 'cash flow a month', tone: points.cashFlow },
					{ value: usd(points.equity), label: 'equity', tone: points.equity },
					points.onInvestment !== null && {
						value: percent(points.onInvestment),
						label: 'return on initial investment',
						tone: points.cashFlow
					},
					points.onEquity !== null && {
						value: percent(points.onEquity),
						label: 'return on equity',
						tone: points.cashFlow
					}
				].filter(Boolean)
			: []
	);
	const facts = $derived(
		points
			? [
					{ label: 'Property value', value: usd(house.value) },
					{ label: 'You owe', value: usd(debtOf(house)) }
				]
			: []
	);
	const potential = $derived(
		furnished
			? [
					{
						name: 'Short-term, by the night',
						demand: furnished.shortDemand,
						range: furnished.short,
						label: 'a month, typical to busy hosts',
						why: furnished.whyShort
					},
					{
						name: 'Medium-term, 1 to 6 months',
						demand: furnished.mediumDemand,
						range: furnished.medium,
						label: 'a month, asking rents',
						why: furnished.whyMedium
					}
				]
			: []
	);
</script>

<div class="review">
	<div class="review__back">
		<Button variant="link" href={OPTIMIZE_LIST}>‹ All properties</Button>
	</div>
	{#if loading}
		<div class="review__top">
			<HouseRing loading />
			<div class="review__intro">
				<h2><Skeleton width="12rem" /></h2>
				<p><Skeleton width="14rem" /></p>
				<p><Skeleton width="8rem" /></p>
				<ul>
					{#each LOADING_BULLETS as bullet (bullet)}
						<li class="review__point"><Skeleton width="12rem" /></li>
					{/each}
				</ul>
			</div>
			<dl class="review__facts">
				{#each FACT_LABELS as label (label)}
					<div>
						<dt>{label}</dt>
						<dd><Skeleton width="6rem" /></dd>
					</div>
				{/each}
			</dl>
		</div>
	{:else}{@render review()}{/if}
</div>

{#snippet review()}
	<div class="review__top">
		<HouseRing {houses} {index} {onpick} />
		<div class="review__intro">
			<h2>{house.address}</h2>
			<p>{sizeOf(house)}</p>
			<p>
				{#if use}{assetName(use)}{:else}
					Reviewed as a long-term rental.
					<a href={editLink(house.id, 'house', 'use')}>Choose the asset type</a>
				{/if}
			</p>
			{#if known}
				<ul>
					{#each bullets as bullet (bullet.label)}
						<li class="review__point review__point--{toneOf(bullet.tone) ?? 'plain'}">
							<b>{bullet.value}</b>
							{bullet.label}
						</li>
					{/each}
				</ul>
			{:else}
				<p>We need a few more numbers before we can review this house.</p>
				<div><Button href={editLink(house.id, missing.step)}>Fill in the rest</Button></div>
			{/if}
		</div>
		{#if known}
			<dl class="review__facts">
				{#each facts as fact (fact.label)}
					<div>
						<dt>{fact.label}</dt>
						<dd>{fact.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>

	{#if known}
		{#if options.length}
			<Card padding="var(--rt-space-4)" flat>
				<div class="review__tile">
					<div class="review__head">
						<h2>{countOf(options.length, 'option', 'options')} for this house</h2>
						{#if options.length > 1}
							<SortMenu label="My goal" options={GOALS} value={goal} onchange={ongoal} />
						{/if}
					</div>
					<div class="review__columns">
						<div>
							{#each tiers as tier (tier.name)}
								<h3>{tier.name}</h3>
								<ul class="review__options">
									{#each tier.list as move (move.id)}
										<li>
											<Button
												variant="ghost"
												aria-pressed={move === chosen}
												onclick={() => (picks[house.id] = move.id)}
											>
												<span class="review__number">{ranked.indexOf(move) + 1}</span>
												<span class="review__words">
													{#if move === best}
														<em>{GOALS.find(({ id }) => id === goal).best}</em>
													{/if}
													<b>{move.short}</b>
													<small>{move.fact}</small>
													<small>{cashText(move)}</small>
													{#if plan.includes(move.id)}<em>✓ In my plan</em>{/if}
												</span>
												<span class="review__gain">
													{#if move.apply}
														<b class:review__up={move.gain >= 0}>{signedUsd(move.gain)}</b>
														<small>a month</small>
													{:else}<small>{move.worth ?? 'Protects you'}</small>{/if}
												</span>
											</Button>
											{#if narrow.current && move === chosen}
												<OptionDetail {house} {area} {move} {plan} {ontoggle} {onunitrent} />
											{/if}
										</li>
									{/each}
								</ul>
							{/each}
						</div>
						{#if !narrow.current}
							<div class="review__side">
								<OptionDetail {house} {area} move={chosen} {plan} {ontoggle} {onunitrent} />
							</div>
						{/if}
					</div>
				</div>
			</Card>
		{:else}
			<h2>No changes to suggest right now</h2>
		{/if}

		{#if fewOptions(houses, moves)}<HelpPrompt {...COACHING} />{/if}

		<section class="review__advisors">
			<h2>Talk to a representative</h2>
			{#each advisors as { icon, logo, logoAlt, question, note, label, href } (href)}
				<HelpPrompt {icon} {logo} {logoAlt} {question} {note} {label} {href} />
			{/each}
			<small>{OWNERSHIP_ADVISORY}</small>
		</section>

		{#if furnished}
			<section>
				<h2>Short-term and medium-term rental potential</h2>
				<div class="review__pair">
					{#each potential as way (way.name)}
						<div>
							<h3>{way.name}</h3>
							<p class="review__demand" class:review__up={way.demand === 'High'}>
								{way.demand} demand
							</p>
							<b class="review__range">{rangeText(way.range)}</b>
							<small>{way.label}</small>
							{#if way.why}<p>{way.why}</p>{/if}
						</div>
					{/each}
				</div>
				<small>
					Ballpark for a {furnished.beds}-bedroom home in the {furnished.place} area, before costs. {furnished.measured
						? 'Based on Airbnb listings there.'
						: 'Estimated from local rents and Airbnb listings in 32 other markets.'}
					{FURNISHED_SOURCES}
				</small>
			</section>
		{/if}

		{#if watch.length}
			<section>
				<h2>Keep an eye on</h2>
				{#each watch as move (move.id)}
					<h3>{move.title}</h3>
					<p><b>{move.headline}</b> {move.caption}</p>
					<p>{move.why}</p>
					{#if move.extra === 'signs'}
						{@const signs = signsOf(area)}
						<div class="review__pair">
							<div>
								<b>Warning signs</b>
								<ul>
									{#each signs.warnings as sign (sign)}<li>{sign}</li>{/each}
								</ul>
							</div>
							{#if signs.holding.length}
								<div>
									<b>What’s holding up</b>
									<ul>
										{#each signs.holding as sign (sign)}<li>{sign}</li>{/each}
									</ul>
								</div>
							{/if}
						</div>
					{/if}
					<MathRows rows={move.rows} note={move.note} />
				{/each}
			</section>
		{/if}

		<div class="review__pair">
			{#if fine.length}
				<section>
					<h2>Also checked, no change needed</h2>
					<ul class="review__fine">
						{#each fine as [name, why] (name)}
							<li><b>{name}</b><small>{why}</small></li>
						{/each}
					</ul>
				</section>
			{/if}
			{#if dates.length}
				<section>
					<h2>Dates to know</h2>
					<dl class="review__dates">
						{#each dates as date (date.label)}
							<div>
								<dt>{date.label}</dt>
								<dd>{date.date}</dd>
							</div>
						{/each}
					</dl>
				</section>
			{/if}
		</div>
	{/if}

	<nav aria-label="Properties">
		<Button variant="link" href={OPTIMIZE_LIST}>‹ All properties</Button>
		{#if next !== null}
			<Button variant="link" onclick={() => onpick(next, true)}>
				Next: {houses[next].address} ›
			</Button>
		{/if}
	</nav>
	<small>{FINE_PRINT}</small>
{/snippet}

<style>
	.review,
	section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.review {
		gap: var(--rt-space-6);
	}
	.review__back :global(.rt-button),
	nav :global(.rt-button) {
		padding: 0;
	}
	h2,
	h3,
	p,
	ul,
	dl,
	dd {
		margin: 0;
	}
	h2,
	.review__range {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	h3 {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	b {
		font-weight: var(--rt-weight-semibold);
	}
	p,
	dt,
	small {
		color: var(--rt-ink-2);
	}
	small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.review__top {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--rt-space-5) var(--rt-space-7);
	}
	.review__intro {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.review__intro h2 {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
	}
	.review__intro ul,
	.review__options,
	.review__fine {
		padding: 0;
		list-style: none;
	}
	.review__point {
		display: flex;
		align-items: baseline;
		gap: var(--rt-space-2);
		padding: var(--rt-space-1) 0;
	}
	.review__point::before {
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: currentcolor;
		content: '';
	}
	.review__point--up,
	.review__up {
		color: var(--rt-up);
	}
	.review__point--down {
		color: var(--rt-error);
	}
	.review__facts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border-block: 1px solid var(--rt-line);
	}
	.review__facts dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.review__facts dd {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.review__tile {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.review__columns,
	.review__pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-5) var(--rt-space-6);
	}
	.review__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.review__columns h3 {
		padding: var(--rt-space-4) 0 var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.review__options {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.review__options li {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.review__options li > :global(.rt-button) {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-4);
		width: 100%;
		height: auto;
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-card);
		text-align: left;
		white-space: normal;
		font-weight: var(--rt-weight-regular);
	}
	.review__options li > :global(.rt-button[aria-pressed='true']) {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
	}
	.review__number {
		display: grid;
		flex: none;
		place-items: center;
		width: var(--rt-space-6);
		height: var(--rt-space-6);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-up);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.review__words {
		flex: 1;
		min-width: 0;
	}
	.review__words b {
		display: block;
	}
	.review__gain {
		flex: none;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	em {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-style: normal;
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
	}
	.review__advisors {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.review__intro a {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
	}
	.review__demand {
		font-weight: var(--rt-weight-semibold);
	}
	.review__fine li,
	.review__dates div {
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.review__dates div,
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--rt-space-2) var(--rt-space-4);
	}
	@media (min-width: 861px) {
		.review__top {
			grid-template-columns: 340px minmax(0, 1fr);
		}
		.review__facts {
			grid-column: 1 / -1;
		}
		.review__columns {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		}
		.review__pair {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.review__side {
			position: sticky;
			top: var(--rt-space-5);
		}
	}
	@media (min-width: 1100px) {
		.review__top {
			grid-template-columns: 340px minmax(0, 1fr) 20rem;
		}
		.review__facts {
			grid-column: auto;
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			padding: 0;
			border-block: 0;
		}
		.review__facts > div {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			gap: var(--rt-space-4);
			padding: var(--rt-space-2) 0;
			border-bottom: 1px solid var(--rt-line);
		}
		.review__facts > div:last-child {
			border-bottom: 0;
		}
	}
</style>

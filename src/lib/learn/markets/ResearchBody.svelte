<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import ScoreMeter from './ScoreMeter.svelte';
	import { figureGroups, rentOutlook } from './metrics.js';
	import { supplyLine } from './rental.js';
	import { ASSUMPTIONS, typicalRental } from './cashflow.js';
	import { SCORES } from './scores.js';
	import Button from '#lib/components/Button/Button.svelte';

	let {
		place,
		scores = {},
		rental = null,
		metrics = {},
		rate = null,
		loading = false,
		hood = false
	} = $props();
	const ratePercent = $derived(rate?.percent ?? ASSUMPTIONS.ratePercent);

	const CARDS = [
		{
			kind: 'cashflow',
			title: 'Cash flow',
			note: 'Long-term rentals: the odds of finding a rental that cash flows, without a lot of crime, in a market that’s getting better. Then jobs, industries, wages and population.'
		},
		{
			kind: 'growth',
			title: 'Growth',
			note: 'Where the market is heading: jobs, people moving in, rent and home value growth, and big employers announced to move in (chip plants, data centers, warehouses, factories, headquarters).'
		},
		{
			kind: 'str',
			title: 'Short-term rental',
			note: 'Vacation demand against home prices: vacation homes, lodging jobs and prices. It shows demand, not rental income. Where we’ve checked the city and county rules, a permit takes a little off, limits cap it at 6 and a ban caps it at 3.',
			optional: true
		},
		{
			kind: 'brrrr',
			title: 'BRRRR',
			note: 'A BRRRR has to cash flow when it’s done and get your money back on the refinance: the long-term rental score counts 50%, the odds of a 100% refinance (homes that need work, and a big gap between a cheap home and a typical one) 30%, and low crime 20%, since it’s still a long-term rental.',
			optional: true
		},
		{
			kind: 'flip',
			title: 'Flip',
			note: 'Homes that sell fast, at higher prices, with enough to buy and sell, and older homes to update, in low-crime areas. Then jobs and wages.',
			optional: true
		}
	];
	const cards = $derived(CARDS.filter((c) => !c.optional || (loading ? !hood : scores?.[c.kind])));
	const HOOD_FACTORS = ['Cash flow on a typical rental', 'Unemployment', 'Industry diversity'];
	const BRRRR_FACTORS = 8;
	const loadingFactors = (kind) => {
		if (kind === 'brrrr') return Array.from({ length: BRRRR_FACTORS }, () => '');
		const labels = SCORES[kind].factors.map((f) => f.label);
		if (!hood) return labels;
		return kind === 'cashflow' ? HOOD_FACTORS : [];
	};
	const TYPICAL_LABELS = [
		'Rent',
		'Vacancy',
		'Mortgage',
		'Property tax',
		'Insurance (estimate)',
		'Repairs',
		'Cash flow'
	];

	const groups = $derived(figureGroups(metrics));
	const outlook = $derived(rentOutlook(metrics));

	const typical = $derived(typicalRental(metrics, ratePercent));
	const dollars = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
	const typicalRows = $derived(
		typical
			? [
					{ label: 'Rent', value: `${dollars(typical.rent)}/mo` },
					{
						label: `Vacancy (${typical.vacancyPct.toFixed(1)}%)`,
						value: dollars(-typical.vacancy)
					},
					{
						label: `Mortgage (${ASSUMPTIONS.downPercent}% down, ${ratePercent}%${rate?.source ? `, ${rate.source}` : ''}, ${ASSUMPTIONS.years} yr)`,
						value: dollars(-typical.mortgage)
					},
					{ label: 'Property tax', value: dollars(-typical.tax) },
					{ label: 'Insurance (estimate)', value: dollars(-typical.insurance) },
					{ label: 'Repairs', value: dollars(-typical.repairs) },
					{ label: 'Cash flow', value: `${dollars(typical.cashFlow)}/mo`, up: typical.cashFlow > 0 }
				]
			: []
	);
	const calculatorHref = $derived(
		typical
			? `/analyze/cash-flow?price=${typical.price}&rent=${typical.rent}&down=${ASSUMPTIONS.downPercent}&rate=${ratePercent}&tax=${typical.tax}&ins=${typical.insurance}`
			: ''
	);
</script>

<div class="rb">
	<div class="rb__top">
		{#each cards as c (c.kind)}
			{@const sc = scores?.[c.kind]}
			<Card padding="var(--rt-space-5)">
				<div class="rb__card">
					<SectionHead title="{c.title} score" level={2} size="title" />
					<ScoreMeter
						score={sc}
						size="large"
						{loading}
						label="{place} {c.title.toLowerCase()} score"
					/>
					{#if loading}
						<p class="rb__note">{c.note}</p>
						<ul class="rb__factors">
							{#each loadingFactors(c.kind) as label, i (i)}
								<li>
									<span
										>{#if label}{label}{:else}<Skeleton width="10rem" />{/if}</span
									>
									<span class="rb__pts"><Skeleton width="3rem" /></span>
								</li>
							{/each}
						</ul>
					{:else if sc}
						<p class="rb__note">{c.note}</p>
						<ul class="rb__factors" aria-label="What goes into the {c.title.toLowerCase()} score">
							{#each sc.factors as f (f.label)}
								<li>
									<span>{f.label}</span>
									<span class="rb__pts">{f.points.toFixed(1)} / 10</span>
								</li>
							{/each}
						</ul>
						{#if sc.note}<p class="rb__note rb__note--strong">{sc.note}</p>{/if}
					{:else}
						<p class="rb__note">Not enough numbers yet to score this.</p>
					{/if}
				</div>
			</Card>
		{/each}
		{#if rental}
			<Card padding="var(--rt-space-5)">
				<div class="rb__card">
					<SectionHead title="Rental demand" level={2} size="title" />
					<p class="rb__outlook">{rental.label}</p>
					<p class="rb__note">{rental.note}</p>
					<ul class="rb__signals" aria-label="Why">
						{#each rental.signals as line (line)}<li>{line}</li>{/each}
					</ul>
					{#if supplyLine(rental.monthsSupply)}
						<p class="rb__note">{supplyLine(rental.monthsSupply)}</p>
					{/if}
				</div>
			</Card>
		{/if}
		{#if loading}
			<Card padding="var(--rt-space-5)">
				<div class="rb__card">
					<SectionHead title="A typical rental here" level={2} size="title" />
					<p class="rb__note"><Skeleton lines={3} /></p>
					<FigureList figures={TYPICAL_LABELS.map((label) => ({ label }))} loading />
					<div>
						<Button variant="tint" size="compact" href="/analyze/cash-flow"
							>Run your own numbers</Button
						>
					</div>
				</div>
			</Card>
		{:else if typical}
			<Card padding="var(--rt-space-5)">
				<div class="rb__card">
					<SectionHead title="A typical rental here" level={2} size="title" />
					<p class="rb__note">
						Buying at the median home value ({dollars(typical.price)}, {dollars(typical.cashIn)} down)
						and renting at {typical.rentSource === 'asking'
							? 'today’s asking rent'
							: 'the Census median rent'}. Investors usually buy below the median, so treat this as
						a comparison between markets.
					</p>
					<FigureList figures={typicalRows} />
					<div>
						<Button variant="tint" size="compact" href={calculatorHref}>Run your own numbers</Button
						>
					</div>
				</div>
			</Card>
		{/if}
		{#if outlook}
			<Card padding="var(--rt-space-5)">
				<div class="rb__card">
					<SectionHead title="Rent outlook" level={2} size="title" />
					<p class="rb__outlook">{outlook}</p>
				</div>
			</Card>
		{/if}
	</div>

	{#if groups.length}
		<div class="rb__groups">
			{#each groups as g (g.id)}
				<section class="rb__group" aria-label={g.title}>
					<SectionHead title={g.title} level={2} size="title" />
					<Card padding="var(--rt-space-5)">
						<FigureList figures={g.figures} />
					</Card>
					{#each g.help as h (h)}<p class="rb__note">{h}</p>{/each}
				</section>
			{/each}
		</div>
	{/if}
</div>

<style>
	.rb {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		width: 100%;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rb__top,
	.rb__groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 1.5rem;
		align-items: start;
	}
	.rb__card,
	.rb__group {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rb__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rb__note--strong {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.rb__outlook {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.rb__signals {
		margin: 0;
		padding-left: var(--rt-space-5);
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rb__factors {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rb__factors li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.rb__pts {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
		font-variant-numeric: tabular-nums;
	}
</style>

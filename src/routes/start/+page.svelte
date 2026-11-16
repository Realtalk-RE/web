<script>
	/**
	 * Get started — for someone who has never bought a rental. Three questions, each built from
	 * the design's inputs: what you want a rental to do (RadioCard, the strategy cards from the
	 * filter sheet), where (MarketMenu, artboard 05), and how many bedrooms (Stepper, artboard
	 * 03). Then one blue action to the matching market with the answers carried along, plus the
	 * cash-flow calculator. Nothing is stored; the answers live in the URL it sends you to.
	 */
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import MarketMenu from '#lib/components/MarketMenu/MarketMenu.svelte';
	import Stepper from '#lib/components/Stepper/Stepper.svelte';
	import Button from '#lib/components/Button/Button.svelte';

	const goals = [
		{
			id: 'cashflow',
			icon: 'trend-up',
			title: 'Pay me every month',
			subtitle: 'Rent covers every cost, with some left over'
		},
		{
			id: 'appreciation',
			icon: 'growth',
			title: 'Grow in value',
			subtitle: 'Might cost a little each month, worth more later'
		},
		{
			id: 'fixrefi',
			icon: 'wrench',
			title: 'Fix it up',
			subtitle: 'Buy a worn home, repair it, pull cash back out'
		}
	];
	const markets = [
		{ code: 'IND', name: 'Indianapolis, IN', note: 'Rent most often covers the mortgage' },
		{ code: 'PHX', name: 'Phoenix, AZ', note: 'Prices cut, rents flat' },
		{ code: 'DFW', name: 'Dallas, TX', note: 'Jobs growing, taxes high' },
		{ code: 'AUS', name: 'Austin, TX', note: 'Cheap to rent, hard to cash flow' },
		{ code: 'LAS', name: 'Las Vegas, NV', note: 'Watch HOA fees' }
	];

	let goal = $state('cashflow');
	let market = $state('IND');
	let beds = $state(3);

	const goalNote = {
		cashflow:
			'Start with the cash-flow calculator. If a home doesn’t leave money after every bill, including repairs, it’s not this kind of deal.',
		appreciation:
			'Know exactly what it costs you each month, and for how long you can carry that. Most people who lose money here run out of patience before the gains show up.',
		fixrefi:
			'Get a contractor’s quote before you offer. Repairs almost always cost more and take longer than the first guess.'
	};
</script>

<svelte:head><title>Get started · RealTalk</title></svelte:head>

<PageSheet
	title="Get started"
	intro="Never bought a rental? Answer three questions and we’ll show you where to look and what to check."
>
	<section class="start__step">
		<h2 class="start__head">1 · What should a rental do for you?</h2>
		<div class="start__goals" role="radiogroup" aria-label="Goal">
			{#each goals as g (g.id)}
				<RadioCard {...g} selected={goal === g.id} onselect={() => (goal = g.id)} />
			{/each}
		</div>
		<p class="start__note">{goalNote[goal]}</p>
	</section>

	<section class="start__step">
		<h2 class="start__head">2 · Where?</h2>
		<div class="start__narrow">
			<MarketMenu
				title=""
				nearby={false}
				current={market}
				onpick={(code) => (market = code)}
				{markets}
			/>
		</div>
	</section>

	<section class="start__step">
		<h2 class="start__head">3 · How big?</h2>
		<div class="start__narrow">
			<Stepper label="Bedrooms" value={beds} min={1} max={6} onchange={(n) => (beds = n)} />
		</div>
	</section>

	<div class="start__actions">
		<Button variant="primary" onclick={() => goto(`/markets/${market}?goal=${goal}&beds=${beds}`)}>
			Show me {markets.find((m) => m.code === market)?.name.split(',')[0]}
		</Button>
		<Button variant="tertiary" onclick={() => goto('/analyze/cash-flow')}>
			Run a deal’s numbers
		</Button>
		<Button variant="tertiary" onclick={() => goto('/polls')}>Practice on real deals</Button>
	</div>
</PageSheet>

<style>
	.start__step {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.start__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.start__goals {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 0.75rem;
	}
	.start__narrow {
		max-width: 26rem;
	}
	.start__note {
		margin: 0;
		max-width: 40rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.start__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
</style>

<script>
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import MarketMenu from '#lib/components/MarketMenu/MarketMenu.svelte';
	import Stepper from '#lib/components/Stepper/Stepper.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CalculatorProgress from '#lib/components/Calculator/CalculatorProgress.svelte';
	import { saveIntent } from '#lib/intent.js';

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
	const questions = [
		{ key: 'goal', title: 'What should a rental do for you?' },
		{ key: 'market', title: 'Where?' },
		{ key: 'beds', title: 'How big?' }
	];
	const goalNote = {
		cashflow:
			'Start with the cash-flow calculator. If a home doesn’t leave money after every bill, including repairs, it’s not this kind of deal.',
		appreciation:
			'Know exactly what it costs you each month, and for how long you can carry that. Most people who lose money here run out of patience before the gains show up.',
		fixrefi:
			'Get a contractor’s quote before you offer. Repairs almost always cost more and take longer than the first guess.'
	};

	let step = $state(0);
	let goal = $state('cashflow');
	let market = $state('IND');
	let beds = $state(3);

	const current = $derived(questions[step]);
	const last = $derived(step === questions.length - 1);
	const city = $derived(markets.find((m) => m.code === market)?.name.split(',')[0] ?? '');

	function keepAnswers() {
		saveIntent({ goal, market, city, beds });
	}

	function go(href) {
		keepAnswers();
		goto(href);
	}

	function next() {
		if (!last) step += 1;
	}
</script>

<svelte:head><title>Get started · RealTalk</title></svelte:head>

<PageSheet
	title="Get started"
	intro="Never bought a rental? Answer three questions and we’ll show you where to look and what to check."
>
	<section class="start__intake">
		<CalculatorProgress
			total={questions.length}
			reached={step + 1}
			label="Question {step + 1} of {questions.length}"
		/>
		<span class="start__count">{step + 1} of {questions.length}</span>

		<h2 class="start__question">{current.title}</h2>

		{#if step === 0}
			<div class="start__goals" role="radiogroup" aria-label="Goal">
				{#each goals as g (g.id)}
					<RadioCard {...g} selected={goal === g.id} onselect={() => (goal = g.id)} />
				{/each}
			</div>
			<p class="start__note">{goalNote[goal]}</p>
		{:else if step === 1}
			<div class="start__market">
				<MarketMenu
					title=""
					nearby={false}
					current={market}
					onpick={(code) => (market = code)}
					{markets}
				/>
			</div>
		{:else}
			<div class="start__beds">
				<Stepper label="Bedrooms" value={beds} min={1} max={6} onchange={(n) => (beds = n)} />
			</div>
		{/if}

		<div class="start__foot">
			{#if step > 0}
				<Button variant="outline" size="small" onclick={() => (step -= 1)}>Back</Button>
			{/if}
			{#if !last}
				<Button variant="primary" size="large" shape="squircle" onclick={next}>Next</Button>
			{/if}
		</div>

		{#if last}
			<div class="start__actions">
				<Button
					variant="primary"
					size="large"
					shape="squircle"
					onclick={() => go(`/markets/${market}?goal=${goal}&beds=${beds}`)}
				>
					Show me {city}
				</Button>
				<Button variant="tertiary" onclick={() => go('/analyze/cash-flow')}>
					Run a deal’s numbers
				</Button>
				<Button variant="tertiary" onclick={() => go('/polls')}>Practice on real deals</Button>
			</div>
		{/if}
	</section>
</PageSheet>

<style>
	.start__intake {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		width: 100%;
		max-width: 44rem;
		margin: 0 auto;
		padding: 2rem 0 1rem;
		min-height: 60vh;
		justify-content: center;
	}
	.start__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.start__question {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-align: center;
	}
	.start__goals {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.75rem;
	}
	.start__market,
	.start__beds {
		width: 100%;
		max-width: 26rem;
		margin: 0 auto;
	}
	.start__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
	.start__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.start__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
</style>

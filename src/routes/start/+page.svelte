<script>
	import { goto } from '$app/navigation';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import MarketMenu from '#lib/components/MarketMenu/MarketMenu.svelte';
	import Stepper from '#lib/components/Stepper/Stepper.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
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
		{
			key: 'goal',
			title: 'What should a rental do for you?',
			sub: 'Pick the one that fits. You can change it any time.'
		},
		{
			key: 'market',
			title: 'Where do you want to look?',
			sub: 'Pick a market. Every other one is a tap away later.'
		},
		{
			key: 'beds',
			title: 'How big a home?',
			sub: 'Bedrooms. We’ll show homes and numbers that size.'
		}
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
	let heading = $state();

	const current = $derived(questions[step]);
	const last = $derived(step === questions.length - 1);
	const city = $derived(markets.find((m) => m.code === market)?.name.split(',')[0] ?? '');

	$effect(() => {
		void step;
		heading?.focus({ preventScroll: true });
	});

	function keepAnswers() {
		saveIntent({ goal, market, city, beds });
	}

	function go(href) {
		keepAnswers();
		goto(href);
	}

	function back() {
		if (step > 0) step -= 1;
		else goto('/');
	}

	function next() {
		if (!last) step += 1;
	}
</script>

<svelte:head><title>Get started · RealTalk</title></svelte:head>

<main class="start">
	<header class="start__bar">
		<Button variant="ghost" shape="circle" aria-label="Back" onclick={back}>
			<Icon name="arrow-left" size={22} />
		</Button>
		<div class="start__progress">
			<CalculatorProgress
				total={questions.length}
				reached={step + 1}
				label="Question {step + 1} of {questions.length}"
			/>
		</div>
		<span class="start__count">{step + 1} of {questions.length}</span>
	</header>

	<div class="start__head">
		<h1 class="start__question" tabindex="-1" bind:this={heading}>{current.title}</h1>
		<p class="start__sub">{current.sub}</p>
	</div>

	<div class="start__body">
		{#if step === 0}
			<div class="start__goals" role="radiogroup" aria-label="Goal">
				{#each goals as g (g.id)}
					<RadioCard {...g} selected={goal === g.id} onselect={() => (goal = g.id)} />
				{/each}
			</div>
			<p class="start__note">{goalNote[goal]}</p>
		{:else if step === 1}
			<MarketMenu
				title=""
				nearby={false}
				current={market}
				onpick={(code) => (market = code)}
				{markets}
			/>
		{:else}
			<div class="start__beds">
				<Stepper label="Bedrooms" value={beds} min={1} max={6} onchange={(n) => (beds = n)} />
			</div>
		{/if}
	</div>

	<footer class="start__foot">
		{#if last}
			<Button
				variant="primary"
				size="large"
				style="width: 100%"
				onclick={() => go(`/markets/${market}?goal=${goal}&beds=${beds}`)}
			>
				Show me {city}
			</Button>
			<div class="start__more">
				<Button variant="link" onclick={() => go('/analyze/cash-flow')}>Run a deal’s numbers</Button>
				<Button variant="link" onclick={() => go('/polls')}>Practice on real deals</Button>
			</div>
		{:else}
			<Button variant="primary" size="large" style="width: 100%" onclick={next}>Continue</Button>
		{/if}
	</footer>
</main>

<style>
	.start {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		max-width: 30rem;
		min-height: 100dvh;
		margin: 0 auto;
		padding: 0.75rem 1.5rem calc(2.5rem + env(safe-area-inset-bottom, 0px));
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.start__bar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0 -0.75rem;
	}
	.start__progress {
		flex: 1;
	}
	.start__count {
		padding-right: 0.75rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.start__head {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding-top: 2rem;
	}
	.start__question {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.start__question:focus {
		outline: none;
	}
	.start__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.start__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 2rem 0 1.5rem;
	}
	.start__goals {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.start__beds {
		width: 100%;
	}
	.start__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.start__foot {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.start__more {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
	}
</style>

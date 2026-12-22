<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { markets as covered } from '#lib/market/markets.js';
	import { placeFor } from '#lib/places/places.js';
	import { propertyTypes } from '#lib/properties/types.js';
	import { lookupProperty } from '#lib/listings/data.js';
	import { addProperty } from '#lib/portfolio/api.js';
	import { money } from '#lib/portfolio/holdings.js';
	import {
		DOOR_OPTIONS,
		PAIN_OPTIONS,
		cashFlowReceipt,
		emptyProperty,
		forgetPending,
		fromLookup,
		linksFor,
		pendingProperty,
		rememberForSave,
		savePendingProperty,
		stepErrors,
		stepsFor
	} from '#lib/onboarding/flow.js';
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
	const firstMarketNotes = {
		IND: 'Rent most often covers the mortgage',
		PHX: 'Prices cut, rents flat',
		DFW: 'Jobs growing, taxes high',
		AUS: 'Cheap to rent, hard to cash flow',
		LAS: 'Watch HOA fees'
	};
	const firstMarkets = Object.entries(firstMarketNotes).map(([code, note]) => {
		const place = placeFor(code);
		return { code, name: `${place.city}, ${place.state}`, note };
	});
	const questions = {
		doors: { title: 'How many doors do you have?', sub: 'Pick the one that fits.' },
		goal: {
			title: 'What should a rental do for you?',
			sub: 'Pick the one that fits. You can change it any time.'
		},
		market: {
			title: 'Where do you want to look?',
			sub: 'Pick a market. Every other one is a tap away later.'
		},
		beds: { title: 'How big a home?', sub: 'Bedrooms. We’ll show homes and numbers that size.' },
		markets: { title: 'Where are your properties?', sub: 'Pick as many as you like.' },
		pains: { title: 'What takes your time?', sub: 'Pick as many as you like.' },
		property: { title: 'Add one property', sub: 'See what it makes each month.' },
		numbers: { title: 'What does it bring in?', sub: 'Monthly amounts. A close guess is fine.' }
	};
	const SKIPPABLE = new Set(['markets', 'pains', 'property', 'numbers']);
	const marketOptions = [
		...covered.map((m) => ({ id: m.code, label: m.name })),
		{ id: 'OTHER', label: 'Somewhere else' }
	];
	const marketLabels = marketOptions.map((option) => option.label);
	const typeLabels = propertyTypes.map((type) => type.name);
	const goalNote = {
		cashflow:
			'Start with the cash-flow calculator. If a home doesn’t leave money after every bill, including repairs, it’s not this kind of deal.',
		appreciation:
			'Know exactly what it costs you each month, and for how long you can carry that. Most people who lose money here run out of patience before the gains show up.',
		fixrefi:
			'Get a contractor’s quote before you offer. Repairs almost always cost more and take longer than the first guess.'
	};

	let step = $state(0);
	let doors = $state('');
	let goal = $state('cashflow');
	let market = $state('IND');
	let beds = $state(3);
	let watched = $state([]);
	let pains = $state([]);
	let property = $state(emptyProperty());
	let attempted = $state(false);
	let query = $state('');
	let looking = $state(false);
	let lookupError = $state('');
	let rentEstimate = $state(0);
	let saving = $state(false);
	let saveError = $state('');
	let resumed = $state(false);
	let heading = $state();

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth.userId);

	const steps = $derived(stepsFor(doors));
	const id = $derived(steps[step]);
	const done = $derived(id === 'result');
	const asked = $derived(steps.filter((name) => name !== 'result'));
	const city = $derived(covered.find((m) => m.code === market)?.name.split(',')[0] ?? '');
	const errors = $derived(attempted ? stepErrors(id, property) : {});
	const hasProperty = $derived(property.city.trim() !== '');
	const hasNumbers = $derived(hasProperty && String(property.monthly_rent).trim() !== '');
	const result = $derived(cashFlowReceipt(property));
	const links = $derived(linksFor(pains));
	const today = new Date().toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});
	const resultTitle = $derived.by(() => {
		if (!hasProperty) return 'You’re set';
		if (!hasNumbers) return 'Your property is ready';
		const flow = result.summary.value;
		if (flow > 0) return `It makes ${money(flow)} a month`;
		if (flow < 0) return `It costs you ${money(flow)} a month`;
		return 'It breaks even';
	});
	const title = $derived(done ? resultTitle : questions[id].title);
	const sub = $derived.by(() => {
		if (!done) return questions[id].sub;
		if (!hasProperty) return 'Add a property when you’re ready to see what it makes.';
		return signedIn
			? 'Save it to track it in My doors.'
			: 'Make an account to keep it in My doors. Until then it stays on this device.';
	});
	const ready = $derived(
		id === 'doors' ? doors !== '' : id === 'markets' ? watched.length > 0 : true
	);

	$effect(() => {
		void step;
		heading?.focus({ preventScroll: true });
	});

	onMount(() => {
		const waiting = pendingProperty(localStorage);
		if (!waiting) return;
		property = waiting;
		doors = 'few';
		step = stepsFor(doors).indexOf('result');
		resumed = true;
	});

	$effect(() => {
		if (!resumed || !signedIn) return;
		resumed = false;
		save();
	});

	const toggled = (list, value) =>
		list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

	function keepAnswers() {
		saveIntent({ goal, market, city, beds });
	}

	function go(href) {
		keepAnswers();
		goto(href);
	}

	function show(next) {
		attempted = false;
		step = next;
	}

	function back() {
		if (step === 0) goto('/');
		else if (done && !hasProperty) show(steps.indexOf('property'));
		else show(step - 1);
	}

	function next(event) {
		event.preventDefault();
		if (id === 'beds' || done || !ready) return;
		attempted = true;
		if (Object.keys(stepErrors(id, property)).length) return;
		if (id === 'markets' && watched.length === 1) property.market = watched[0];
		show(step + 1);
	}

	function skip() {
		if (id === 'property') property = emptyProperty();
		if (id === 'numbers') {
			property = {
				...property,
				monthly_rent: '',
				monthly_mortgage: '',
				monthly_expenses: '',
				purchase_price: ''
			};
		}
		show(id === 'property' ? steps.indexOf('result') : step + 1);
	}

	async function lookUp() {
		if (!query.trim() || looking) return;
		looking = true;
		lookupError = '';
		try {
			const found = await lookupProperty(query.trim());
			property = fromLookup(property, found);
			rentEstimate = found.rentEstimate ?? 0;
		} catch (err) {
			lookupError = err?.message || 'We couldn’t look that up. Try again.';
		} finally {
			looking = false;
		}
	}

	async function save() {
		rememberForSave(localStorage, $state.snapshot(property));
		if (!signedIn) {
			goto('/auth');
			return;
		}
		saving = true;
		saveError = '';
		try {
			await savePendingProperty(localStorage, addProperty);
			await goto('/me/profile?tab=doors');
		} catch (err) {
			saveError = err?.message || 'We couldn’t save that. Try again.';
		} finally {
			saving = false;
		}
	}

	function leave() {
		forgetPending(localStorage);
		goto('/');
	}
</script>

<svelte:head><title>Get started · RealTalk</title></svelte:head>

<main class="start">
	<header class="start__bar">
		<Button variant="ghost" shape="circle" aria-label="Back" onclick={back}>
			<Icon name="arrow-left" size={22} />
		</Button>
		{#if !done}
			<div class="start__progress">
				<CalculatorProgress
					total={asked.length}
					reached={step + 1}
					label="Question {step + 1} of {asked.length}"
				/>
			</div>
			<span class="start__count">{step + 1} of {asked.length}</span>
		{/if}
	</header>

	<div class="start__head">
		<h1 class="start__question" tabindex="-1" bind:this={heading}>{title}</h1>
		<p class="start__sub">{sub}</p>
	</div>

	<form class="start__form" onsubmit={next} novalidate>
		<div class="start__body">
			{#if id === 'doors'}
				<ChoiceList
					label={title}
					layout="column"
					options={DOOR_OPTIONS}
					selected={[doors]}
					onpick={(value) => (doors = value)}
				/>
			{:else if id === 'goal'}
				<div class="start__stack" role="radiogroup" aria-label="Goal">
					{#each goals as g (g.id)}
						<RadioCard {...g} selected={goal === g.id} onselect={() => (goal = g.id)} />
					{/each}
				</div>
				<p class="start__note">{goalNote[goal]}</p>
			{:else if id === 'market'}
				<MarketMenu
					title=""
					nearby={false}
					current={market}
					onpick={(code) => (market = code)}
					markets={firstMarkets}
				/>
			{:else if id === 'beds'}
				<div class="start__beds">
					<Stepper label="Bedrooms" value={beds} min={1} max={6} onchange={(n) => (beds = n)} />
				</div>
			{:else if id === 'markets'}
				<ChoiceList
					multiple
					label={title}
					options={marketOptions}
					selected={watched}
					onpick={(value) => (watched = toggled(watched, value))}
				/>
			{:else if id === 'pains'}
				<ChoiceList
					multiple
					label={title}
					options={PAIN_OPTIONS}
					selected={pains}
					onpick={(value) => (pains = toggled(pains, value))}
				/>
			{:else if id === 'property'}
				{#if signedIn}
					<div class="start__stack">
						<Input label="Listing link or address" bind:value={query} error={lookupError} />
						<Button
							variant="outline"
							type="button"
							disabled={!query.trim() || looking}
							onclick={lookUp}
						>
							{looking ? 'Looking up…' : 'Fill from listing'}
						</Button>
					</div>
				{/if}
				<div class="start__stack">
					<Input label="City" bind:value={property.city} error={errors.city} />
					<Input
						label="Street address (optional)"
						bind:value={property.address}
						error={errors.address}
					/>
					<Select
						label="Market"
						options={marketLabels}
						value={marketOptions.find((m) => m.id === property.market)?.label}
						onchange={(label) =>
							(property.market = marketOptions.find((m) => m.label === label).id)}
					/>
					<Select
						label="Property type"
						options={typeLabels}
						value={propertyTypes.find((t) => t.id === property.type)?.name}
						onchange={(label) => {
							property.type = propertyTypes.find((t) => t.name === label).id;
							property.units = property.type === 'duplex' ? '2' : '1';
						}}
					/>
					{#if property.type === 'multifamily'}
						<Input
							label="Units"
							inputmode="numeric"
							bind:value={property.units}
							error={errors.units}
						/>
					{/if}
				</div>
			{:else if id === 'numbers'}
				<div class="start__stack">
					<Input
						label="Rent a month"
						inputmode="decimal"
						bind:value={property.monthly_rent}
						error={errors.monthly_rent}
					/>
					<Input
						label="Mortgage payment a month"
						inputmode="decimal"
						bind:value={property.monthly_mortgage}
						error={errors.monthly_mortgage}
					/>
					<Input
						label="Other costs a month"
						inputmode="decimal"
						bind:value={property.monthly_expenses}
						error={errors.monthly_expenses}
					/>
					<p class="start__note">
						Tax, insurance, repairs and HOA that your mortgage payment doesn’t already cover.
					</p>
					<Input
						label="What you paid (optional)"
						inputmode="decimal"
						bind:value={property.purchase_price}
						error={errors.purchase_price}
					/>
					{#if rentEstimate}
						<p class="start__note">Listing data estimates rent at {money(rentEstimate)} a month.</p>
					{/if}
				</div>
			{:else}
				{#if hasNumbers}
					<CalculatorReceipt
						receipt={result.receipt}
						summary={result.summary}
						title="Monthly cash flow"
						place={property.address || property.city}
						date={today}
						sourcesLabel=""
						foot="These are the numbers you entered."
					/>
				{/if}
				{#if links.length}
					<div class="start__links">
						{#each links as link (link.href)}
							<Button variant="outline" href={link.href}>{link.label}</Button>
						{/each}
					</div>
				{/if}
			{/if}
		</div>

		<footer class="start__foot">
			{#if saveError}<p class="start__error" role="alert">{saveError}</p>{/if}
			{#if id === 'beds'}
				<Button
					variant="primary"
					size="large"
					type="button"
					style="width: 100%"
					onclick={() => go(`/markets/${market}?goal=${goal}&beds=${beds}`)}
				>
					Show me {city}
				</Button>
				<div class="start__more">
					<Button variant="link" type="button" onclick={() => go('/analyze/cash-flow')}>
						Run a deal’s numbers
					</Button>
					<Button variant="link" type="button" onclick={() => go('/polls')}>
						Practice on real deals
					</Button>
				</div>
			{:else if done && hasProperty}
				<Button
					variant="primary"
					size="large"
					type="button"
					style="width: 100%"
					disabled={saving}
					onclick={save}
				>
					{saving ? 'Saving…' : signedIn ? 'Save to My doors' : 'Make an account to save'}
				</Button>
				<Button variant="ghost" type="button" onclick={leave}>Not now</Button>
			{:else if done}
				<Button
					variant="primary"
					size="large"
					type="button"
					style="width: 100%"
					onclick={() => goto('/me/profile?tab=doors')}
				>
					Go to My doors
				</Button>
				<Button variant="ghost" type="button" onclick={() => goto('/analyze')}
					>Open the calculators</Button
				>
			{:else}
				{#if SKIPPABLE.has(id)}
					<Button variant="ghost" type="button" onclick={skip}>Skip this step</Button>
				{/if}
				<Button variant="primary" size="large" type="submit" style="width: 100%" disabled={!ready}>
					Continue
				</Button>
			{/if}
		</footer>
	</form>
</main>

<style>
	.start {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--rt-width-narrow);
		min-height: 100dvh;
		margin: 0 auto;
		padding: calc(1.25rem + env(safe-area-inset-top, 0px)) var(--rt-gutter) 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.start__bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		margin: 0 -0.75rem;
	}
	.start__progress {
		flex: 1;
	}
	.start__count {
		padding-right: var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.start__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-6);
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
	.start__form {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.start__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-6) 0 var(--rt-space-5);
	}
	.start__stack,
	.start__links {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.start__beds {
		width: 100%;
	}
	.start__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
		text-align: center;
	}
	.start__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.start__foot {
		position: sticky;
		bottom: 0;
		z-index: calc(var(--rt-z-raised) + 3);
		padding: 0.75rem 0 calc(1.5rem + env(safe-area-inset-bottom, 0px));
		background: var(--rt-screen);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.start__more {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--rt-space-2) var(--rt-space-5);
	}
	@media (max-width: 767px) {
		.start {
			padding-inline: 1rem;
		}
	}
</style>

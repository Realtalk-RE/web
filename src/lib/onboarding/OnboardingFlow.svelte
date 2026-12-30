<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import CityPicker from '#lib/market/CityPicker.svelte';
	import CalculatorProgress from '#lib/components/Calculator/CalculatorProgress.svelte';
	import {
		readJourney,
		readMemberAnswers,
		readMemberCities,
		saveJourney,
		saveMemberAnswers,
		saveMemberCities
	} from '#lib/member.js';
	import { pushMember } from '#lib/memberApi.js';
	import IntroStage from './IntroStage.svelte';
	import { DOOR_OPTIONS } from './flow.js';
	import { goalFor, seedFeedPrefs } from './feedSeed.js';
	import { marketForCityId } from '#lib/market/findMarket.js';
	import { readIntent, saveIntent } from '#lib/intent.js';
	import { buildPath, goalShapesPath, typeShapesPath } from '#lib/learn/path.js';
	import {
		BUDGETS,
		EXPERIENCE,
		INVEST_TYPES,
		TIMELINES,
		cleanGoals,
		goalsFor,
		roleFor,
		whyFor
	} from './why.js';

	let { learn = false, onfinish, onskip } = $props();

	const SITE_STEPS = [
		'location',
		'markets',
		'type',
		'doors',
		'budget',
		'timeline',
		'experience',
		'goals',
		'why'
	];
	const INTRO = {
		title: 'We show the math. You make the call.',
		sub: 'News, maps, deal calculators and real owners, in one place.'
	};
	const saved = readJourney();
	const firstVisit = !learn && !saved.experience;

	let intro = $state(firstVisit);
	let step = $state(0);
	let experience = $state(saved.experience);
	let goals = $state(saved.goals);
	let location = $state(saved.location);
	let cities = $state(readMemberCities());
	let investType = $state(saved.investType);
	let otherType = $state(saved.otherType);
	let doors = $state(saved.doors);
	let budget = $state(saved.budget);
	let timeline = $state(saved.timeline);
	let heading = $state();

	const STEPS = $derived(
		learn
			? [
					'experience',
					'goals',
					'type',
					...(experience === 'new' ? [] : ['doors']),
					'timeline',
					'path'
				]
			: SITE_STEPS
	);
	const id = $derived(STEPS[step]);
	const path = $derived(id === 'path' ? buildPath(readJourney()) : null);
	const why = $derived(whyFor(experience));
	const options = $derived(
		goalsFor(experience).filter((goal) => !learn || goalShapesPath(goal.id))
	);
	const budgetLabels = BUDGETS.map((option) => option.label);
	const typeLabels = INVEST_TYPES.map((type) => type.label);
	const pathTypes = [
		...INVEST_TYPES.filter((type) => typeShapesPath(type.id)),
		{ id: '', label: 'Not sure yet' }
	];
	const learnQuestions = {
		experience: {
			title: 'How much have you done in real estate?',
			sub: 'This sets where your lessons start.'
		},
		goals: {
			title: 'What do you want help with?',
			sub: 'Pick as many as you like. These lessons move up.'
		},
		type: {
			title: 'What do you want to invest in?',
			sub: 'You’ll get lessons made for it.'
		},
		doors: {
			title: 'How many doors do you own?',
			sub: 'The loan lessons change once you own a rental.'
		},
		timeline: {
			title: 'When do you want to buy?',
			sub: 'If you’re ready now, we add loans and offers.'
		}
	};
	const questions = {
		location: { title: 'Where are you located?', sub: 'Your town or city.' },
		markets: {
			title: 'Which markets are you interested in?',
			sub: 'Pick up to 5. We’ll show their prices, rents and news.'
		},
		type: { title: 'What do you invest in?', sub: 'Pick the closest fit.' },
		doors: { title: 'How many doors do you have?', sub: 'Pick the one that fits.' },
		budget: { title: 'What’s your price range?', sub: 'For the homes you want to buy.' },
		timeline: { title: 'When do you want to buy?', sub: 'Pick the one that fits.' },
		experience: {
			title: 'What’s your skill level?',
			sub: 'How much have you done in real estate?'
		},
		goals: { title: 'What do you want out of it?', sub: 'Pick as many as you like.' }
	};
	const copy = $derived.by(() => {
		if (intro) return INTRO;
		if (id === 'path') return { title: 'Your path is ready', sub: path.headline };
		if (id === 'why') return { title: why.headline, sub: why.lede };
		return learn ? learnQuestions[id] : questions[id];
	});
	const { title, sub } = $derived(copy);
	const canGoBack = $derived(!intro && (step > 0 || firstVisit));

	$effect(() => {
		void [intro, step];
		heading?.focus({ preventScroll: true });
	});

	function pickExperience(value) {
		if (value !== experience) goals = [];
		experience = value;
	}

	function toggleGoal(value) {
		goals = goals.includes(value) ? goals.filter((goal) => goal !== value) : [...goals, value];
	}

	function remember() {
		const journey = saveJourney({
			experience,
			goals: cleanGoals(experience, goals),
			location,
			investType,
			otherType,
			doors,
			budget,
			timeline
		});
		saveMemberCities(cities);
		seedFeed(journey);
		const answers = readMemberAnswers();
		if (!answers.role) saveMemberAnswers({ ...answers, role: roleFor(experience) });
		pushMember();
	}

	function seedFeed(journey) {
		seedFeedPrefs(localStorage, journey, cities);
		if (readIntent()) return;
		const market = cities.map((id) => marketForCityId(id)).find(Boolean);
		if (!market) return;
		saveIntent({
			goal: goalFor(journey.investType),
			market: market.code,
			city: market.name.split(',')[0],
			beds: 3
		});
	}

	function next() {
		if (id === 'experience' && !experience) return;
		if (id === (learn ? 'timeline' : 'goals')) remember();
		step += 1;
	}

	function back() {
		if (step > 0) step -= 1;
		else intro = firstVisit;
	}

	function finish(href) {
		onfinish?.(href);
	}
</script>

<div class="onboarding">
	<header class="onboarding__bar">
		{#if canGoBack}
			<Button variant="ghost" shape="circle" aria-label="Back" onclick={back}>
				<Icon name="arrow-left" size={22} />
			</Button>
		{/if}
		<div class="onboarding__progress">
			{#if intro}
				<Logo kind="lockup" tone="paper" size={24} />
			{:else}
				<CalculatorProgress
					total={STEPS.length}
					reached={step + 1}
					label="Step {step + 1} of {STEPS.length}"
				/>
			{/if}
		</div>
		{#if onskip}
			<Button variant="link" onclick={onskip}>Skip</Button>
		{/if}
	</header>

	<div class="onboarding__head">
		<h1 class="onboarding__title" tabindex="-1" bind:this={heading}>{title}</h1>
		<p class="onboarding__sub">{sub}</p>
	</div>

	<div class="onboarding__body">
		{#if intro}
			<IntroStage />
		{:else if id === 'location'}
			<Input
				label="Town or city"
				placeholder="Phoenix, AZ"
				autocomplete="address-level2"
				bind:value={location}
			/>
		{:else if id === 'markets'}
			<CityPicker bind:ids={cities} />
		{:else if id === 'type' && learn}
			<ChoiceList
				label={title}
				layout="column"
				options={pathTypes}
				selected={[typeShapesPath(investType) ? investType : '']}
				onpick={(value) => (investType = value)}
			/>
		{:else if id === 'type'}
			<Select
				label="Type of investing"
				options={typeLabels}
				value={INVEST_TYPES.find((type) => type.id === investType)?.label ?? ''}
				onchange={(label) => (investType = INVEST_TYPES.find((type) => type.label === label).id)}
			/>
			{#if investType === 'other'}
				<Input label="Tell us what" bind:value={otherType} />
			{/if}
		{:else if id === 'doors'}
			<ChoiceList
				label={title}
				layout="column"
				options={DOOR_OPTIONS}
				selected={[doors]}
				onpick={(value) => (doors = value)}
			/>
		{:else if id === 'budget'}
			<Select
				label="Price range"
				options={budgetLabels}
				value={BUDGETS.find((option) => option.id === budget)?.label ?? ''}
				onchange={(label) => (budget = BUDGETS.find((option) => option.label === label).id)}
			/>
		{:else if id === 'timeline'}
			<ChoiceList
				label={title}
				layout="column"
				options={TIMELINES}
				selected={[timeline]}
				onpick={(value) => (timeline = value)}
			/>
		{:else if id === 'experience'}
			<div class="onboarding__stack" role="radiogroup" aria-label="Experience">
				{#each EXPERIENCE as option (option.id)}
					<RadioCard
						{...option}
						selected={experience === option.id}
						onselect={() => pickExperience(option.id)}
					/>
				{/each}
			</div>
		{:else if id === 'goals'}
			<ChoiceList
				multiple
				label={title}
				layout="column"
				{options}
				selected={goals}
				onpick={toggleGoal}
			/>
		{:else if id === 'path'}
			<ol class="onboarding__points">
				{#each path.units as unit, i (unit.id)}
					<li class="onboarding__point">
						<span class="onboarding__icon onboarding__icon--number" aria-hidden="true">{i + 1}</span
						>
						<span class="onboarding__text">
							<span class="onboarding__point-title">{unit.title}</span>
							<span class="onboarding__point-body"
								>{unit.reason} · {unit.lessons.length} lessons</span
							>
						</span>
					</li>
				{/each}
			</ol>
		{:else}
			<ul class="onboarding__points">
				{#each why.points as point (point.title)}
					<li class="onboarding__point">
						<span class="onboarding__icon" aria-hidden="true"
							><Icon name={point.icon} size={20} /></span
						>
						<span class="onboarding__text">
							<span class="onboarding__point-title">{point.title}</span>
							<span class="onboarding__point-body">{point.body}</span>
						</span>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<footer class="onboarding__foot" class:onboarding__foot--pinned={intro || learn}>
		{#if intro}
			<Button variant="primary" size="large" style="width: 100%" onclick={() => (intro = false)}>
				Get started
			</Button>
		{:else if id === 'path'}
			<Button variant="primary" size="large" style="width: 100%" onclick={() => finish('/learn')}>
				Start my path
			</Button>
		{:else if id === 'why'}
			<Button
				variant="primary"
				size="large"
				style="width: 100%"
				onclick={() => finish(why.cta.href)}
			>
				{why.cta.label}
			</Button>
			<Button variant="ghost" onclick={() => finish('/')}>Show me my feed</Button>
		{:else}
			<Button
				variant="primary"
				size="large"
				style="width: 100%"
				disabled={id === 'experience' && !experience}
				onclick={next}
			>
				{learn && id === 'timeline' ? 'See my path' : 'Continue'}
			</Button>
			{#if !learn && id !== 'experience'}
				<Button variant="ghost" onclick={next}>Skip this one</Button>
			{/if}
		{/if}
	</footer>
</div>

<style>
	.onboarding {
		display: flex;
		flex-direction: column;
		flex: 1;
		width: 100%;
		min-height: 0;
		gap: var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.onboarding__bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.onboarding__progress {
		flex: 1;
		display: grid;
		justify-items: start;
	}
	.onboarding__progress > :global(:not(.rt-logo)) {
		justify-self: stretch;
	}
	.onboarding__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.onboarding__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.onboarding__title:focus {
		outline: none;
	}
	.onboarding__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		text-wrap: balance;
	}
	.onboarding__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.onboarding__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.onboarding__points {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.onboarding__point {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
	.onboarding__icon {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}
	.onboarding__icon--number {
		font-weight: 600;
	}
	.onboarding__text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.onboarding__point-title {
		font-weight: 600;
	}
	.onboarding__point-body {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.onboarding__foot {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.onboarding__foot--pinned {
		position: sticky;
		bottom: 0;
		padding-block: var(--rt-space-2);
		background: var(--rt-paper);
	}
	.onboarding__foot--pinned::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		height: var(--rt-space-6);
		background: var(--rt-paper);
	}
	.onboarding {
		--picked: color-mix(in srgb, var(--rt-blue) 10%, var(--rt-paper));
	}
	.onboarding :global(.rt-calc-progress .rt-calc-progress__bar--on) {
		background: var(--rt-blue);
	}
	.onboarding :global(.rt-choices__option[aria-pressed='true']) {
		background: var(--picked);
		box-shadow: inset 0 0 0 2px var(--rt-blue);
		color: var(--rt-blue-text);
	}
	.onboarding :global(.rt-radio-card--selected) {
		border-color: var(--rt-blue);
		background: var(--picked);
		box-shadow: inset 0 0 0 1px var(--rt-blue);
	}
	.onboarding :global(.rt-radio-card--selected :is(.rt-radio-card__icon, .rt-radio-card__title)),
	.onboarding :global(.rt-radio-card--selected .rt-radio-card__subtitle) {
		color: var(--rt-blue-text);
	}
</style>

<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import CalculatorProgress from '#lib/components/Calculator/CalculatorProgress.svelte';
	import { readMemberAnswers, readJourney, saveJourney, saveMemberAnswers } from '#lib/member.js';
	import { pushMember } from '#lib/memberApi.js';
	import { EXPERIENCE, cleanGoals, goalsFor, roleFor, whyFor } from './why.js';

	let { onfinish, onskip } = $props();

	const STEPS = ['experience', 'goals', 'why'];
	const saved = readJourney();

	let step = $state(0);
	let experience = $state(saved.experience);
	let goals = $state(saved.goals);
	let heading = $state();

	const id = $derived(STEPS[step]);
	const why = $derived(whyFor(experience));
	const options = $derived(goalsFor(experience));
	const questions = {
		experience: { title: 'How much have you done in real estate?', sub: 'Pick the one that fits.' },
		goals: { title: 'What do you want out of it?', sub: 'Pick as many as you like.' }
	};
	const title = $derived(id === 'why' ? why.headline : questions[id].title);
	const sub = $derived(id === 'why' ? why.lede : questions[id].sub);

	$effect(() => {
		void step;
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
		saveJourney({ experience, goals: cleanGoals(experience, goals) });
		const answers = readMemberAnswers();
		if (!answers.role) saveMemberAnswers({ ...answers, role: roleFor(experience) });
		pushMember();
	}

	function next() {
		if (id === 'experience' && !experience) return;
		if (id === 'goals') remember();
		step += 1;
	}

	function back() {
		if (step > 0) step -= 1;
	}

	function finish(href) {
		onfinish?.(href);
	}
</script>

<div class="onboarding">
	<header class="onboarding__bar">
		{#if step > 0}
			<Button variant="ghost" shape="circle" aria-label="Back" onclick={back}>
				<Icon name="arrow-left" size={22} />
			</Button>
		{/if}
		<div class="onboarding__progress">
			<CalculatorProgress
				total={STEPS.length}
				reached={step + 1}
				label="Step {step + 1} of {STEPS.length}"
			/>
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
		{#if id === 'experience'}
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

	<footer class="onboarding__foot">
		{#if id === 'why'}
			<Button
				variant="primary"
				size="large"
				style="width: 100%"
				onclick={() => finish(why.cta.href)}
			>
				{why.cta.label}
			</Button>
			<Button variant="ghost" onclick={() => finish('/')}>Take me to the home page</Button>
		{:else}
			<Button
				variant="primary"
				size="large"
				style="width: 100%"
				disabled={id === 'experience' && !experience}
				onclick={next}
			>
				Continue
			</Button>
			{#if id === 'goals'}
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
</style>

<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import CalculatorProgress from '#lib/components/Calculator/CalculatorProgress.svelte';
	import { safeNext } from '#lib/auth';
	import * as forum from '#lib/forums/api.js';
	import { useClerkContext } from 'svelte-clerk';
	import CityPicker from '#lib/market/CityPicker.svelte';
	import {
		ROLES,
		STRATEGIES,
		readMemberAnswers,
		readMemberCities,
		saveMemberAnswers,
		saveMemberCities
	} from '#lib/member.js';
	import { pushMember } from '#lib/memberApi.js';

	const ctx = useClerkContext();

	const allQuestions = [
		{
			id: 'name',
			title: 'What should we call you?',
			sub: 'Your name and town show on your posts.'
		},
		{
			id: 'cities',
			title: 'Which cities are you watching?',
			sub: 'Pick up to 5. The top of your feed shows sales prices, rents, days on market and new supply there. Skip it and we’ll use the city you’re in.'
		},
		{ id: 'role', title: 'What describes you?', sub: 'Pick one. You can change it later.' },
		{
			id: 'strategies',
			title: 'What do you invest in?',
			sub: 'Pick any. We’ll show you more of it.'
		}
	];

	const only = page.url.searchParams.get('step');
	const questions = allQuestions.some((q) => q.id === only)
		? allQuestions.filter((q) => q.id === only)
		: allQuestions;

	const back = $derived(safeNext(page.url.searchParams.get('next') ?? '') || '/');

	let step = $state(0);
	let displayName = $state('');
	let location = $state('');
	let role = $state(readMemberAnswers().role);
	let strategies = $state(readMemberAnswers().strategies);
	let cities = $state(readMemberCities());
	let saving = $state(false);
	let error = $state('');
	let heading = $state();

	const current = $derived(questions[step]);
	const last = $derived(step === questions.length - 1);

	$effect(() => {
		void step;
		heading?.focus({ preventScroll: true });
	});

	function toggleStrategy(id) {
		strategies = strategies.includes(id) ? strategies.filter((s) => s !== id) : [...strategies, id];
	}

	async function saveName() {
		if (!displayName.trim() && !location.trim()) return true;
		saving = true;
		error = '';
		try {
			const profile = await forum.ensureProfile();
			await forum.saveProfile({
				handle: profile.handle,
				avatarUrl: profile.avatar_url || forum.accountPhoto(ctx.user),
				displayName: displayName.trim(),
				location: location.trim()
			});
			return true;
		} catch (err) {
			error = err?.message ?? 'We couldn’t save that. Try again.';
			return false;
		} finally {
			saving = false;
		}
	}

	function saveAll() {
		saveMemberAnswers({ role, strategies });
		saveMemberCities(cities);
		pushMember();
	}

	async function next() {
		if (current.id === 'name' && !(await saveName())) return;
		saveAll();
		if (last) goto(back);
		else step += 1;
	}

	function skip() {
		saveAll();
		if (last) goto(back);
		else step += 1;
	}
</script>

<svelte:head><title>Welcome · RealTalk</title></svelte:head>

<main class="welcome">
	<header class="welcome__bar">
		<div class="welcome__progress">
			<CalculatorProgress
				total={questions.length}
				reached={step + 1}
				label="Step {step + 1} of {questions.length}"
			/>
		</div>
		<Button variant="link" onclick={() => goto(back)}>Skip all</Button>
	</header>

	<div class="welcome__head">
		<h1 class="welcome__question" tabindex="-1" bind:this={heading}>{current.title}</h1>
		<p class="welcome__sub">{current.sub}</p>
	</div>

	<div class="welcome__body">
		{#if current.id === 'name'}
			<Input
				label="Your name"
				placeholder="First and last"
				autocomplete="name"
				bind:value={displayName}
				{error}
			/>
			<Input label="Town or city" placeholder="Phoenix, AZ" bind:value={location} />
		{:else if current.id === 'cities'}
			<CityPicker bind:ids={cities} />
		{:else if current.id === 'role'}
			<div class="welcome__cards" role="radiogroup" aria-label="What describes you">
				{#each ROLES as r (r.id)}
					<RadioCard {...r} selected={role === r.id} onselect={() => (role = r.id)} />
				{/each}
			</div>
		{:else}
			<div class="welcome__cards" role="group" aria-label="Strategies">
				{#each STRATEGIES as s (s.id)}
					<RadioCard
						{...s}
						multiple
						selected={strategies.includes(s.id)}
						onselect={() => toggleStrategy(s.id)}
					/>
				{/each}
			</div>
		{/if}
	</div>

	<footer class="welcome__foot">
		<Button variant="primary" size="large" style="width: 100%" disabled={saving} onclick={next}>
			{last ? 'Done' : 'Continue'}
		</Button>
		<Button variant="link" onclick={skip}>Skip this one</Button>
	</footer>
</main>

<style>
	.welcome {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--rt-width-narrow);
		min-height: 100dvh;
		margin: 0 auto;
		padding: 0.75rem var(--rt-gutter) calc(2.5rem + env(safe-area-inset-bottom, 0px));
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.welcome__bar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.welcome__progress {
		flex: 1;
	}
	.welcome__head {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding-top: 2rem;
	}
	.welcome__question {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.welcome__question:focus {
		outline: none;
	}
	.welcome__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.welcome__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 2rem 0 1.5rem;
	}
	.welcome__cards {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.welcome__foot {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
</style>

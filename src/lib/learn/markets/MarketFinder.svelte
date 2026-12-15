<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';
	import { placeName } from './data.js';
	import { QUESTIONS, STATES, answersSummary, leadLinks, questionsFor, rank } from './quiz.js';
	import { compareHref, shortlist, toggleSaved } from './shortlist.svelte.js';

	/**
	 * Find your market: asks a few questions one at a time, or lets the member skip them and set
	 * the same answers as filters. Every answer narrows the markets right away (the globe fades
	 * the rest). `answers` is shared with the page; `onfocus(market)` flies the globe there.
	 */
	let { markets = [], byId = {}, answers = $bindable({}), startAsking = false, onfocus } = $props();

	const TOP = 5;
	const MORE = 20;
	const ANY = 'Any';

	let mode = $state(startAsking ? 'ask' : Object.keys(answers).length ? 'explore' : 'intro');
	let step = $state(0);
	let amount = $state('');
	let showMore = $state(false);

	const questions = $derived(questionsFor(answers));
	const question = $derived(mode === 'ask' ? questions[step] : null);
	const matches = $derived(rank(markets, answers));
	const shown = $derived(matches.slice(0, showMore ? MORE : TOP));
	const links = $derived(leadLinks(answers, matches));
	const saved = $derived(shortlist.ids.map((id) => byId[id]).filter(Boolean));

	function next() {
		const list = questionsFor(answers);
		if (step + 1 < list.length) step += 1;
		else mode = 'explore';
	}
	function back() {
		if (step > 0) step -= 1;
		else mode = 'intro';
	}
	function choose(id) {
		answers = { ...answers, [question.id]: id };
		next();
	}
	function startQuestions() {
		step = 0;
		mode = 'ask';
	}
	function reset() {
		answers = {};
		amount = '';
		showMore = false;
		mode = 'intro';
	}

	// Filters: the same questions as dropdowns, for exploring without the step-by-step.
	const FILTERS = ['budget', 'strategy', 'distance', 'size', 'safety'];
	const filterQuestions = $derived(
		QUESTIONS.filter((q) => FILTERS.includes(q.id) && (!q.when || q.when(answers)))
	);
	const titleOf = (q, id) => q.choices.find((c) => c.id === id)?.title ?? ANY;
	function setFilter(q, title) {
		const c = q.choices.find((x) => x.title === title);
		answers = { ...answers, [q.id]: c?.id ?? '' };
	}
	const FILTER_LABEL = {
		budget: 'Budget',
		strategy: 'Strategy',
		distance: 'How far from home',
		size: 'Market size',
		safety: 'Safety matters'
	};

	const stateOptions = [ANY, ...Object.values(STATES)];
	const stateName = $derived(STATES[answers.homeState] ?? ANY);
	const NOT_SURE = 'Not sure / somewhere else';
	const citiesInState = $derived(
		markets
			.filter((m) => m.state === answers.homeState)
			.sort((a, b) => a.name.localeCompare(b.name))
	);
	const cityName = $derived(
		citiesInState.find((m) => m.id === answers.homeMarket)?.name ?? NOT_SURE
	);
	function setState(name) {
		const code = Object.keys(STATES).find((k) => STATES[k] === name) ?? '';
		answers = { ...answers, homeState: code, homeMarket: '' };
	}
	function setCity(name) {
		const m = citiesInState.find((c) => c.name === name);
		answers = { ...answers, homeMarket: m?.id ?? '' };
	}
</script>

<section class="mf" aria-label="Find your market">
	{#if mode === 'intro'}
		<h2 class="mf__title">
			Can we ask you a few quick questions to help determine what you’re looking for?
		</h2>
		<p class="mf__note">
			About a minute. The map narrows as you answer. Your answers stay on this device.
		</p>
		<div class="mf__row">
			<Button variant="primary" onclick={startQuestions}>Yes, let’s go</Button>
			<Button variant="link" onclick={() => (mode = 'explore')}>I’ll explore on my own</Button>
		</div>
	{:else if question}
		<p class="mf__count">
			Question {step + 1} of {questions.length} · {matches.length}
			{matches.length === 1 ? 'market fits' : 'markets fit'} so far
		</p>
		<h2 class="mf__title">{question.title}</h2>

		{#if question.kind === 'amount'}
			<Input
				label="Pre-approval amount"
				placeholder="300000"
				inputmode="numeric"
				bind:value={amount}
			/>
			<div class="mf__row">
				<Button
					variant="primary"
					onclick={() => {
						answers = { ...answers, approvedAmount: Number(amount.replace(/[^\d]/g, '')) || '' };
						next();
					}}>Next</Button
				>
				<Button variant="link" onclick={next}>Skip</Button>
			</div>
		{:else if question.kind === 'home'}
			<div class="mf__pickers">
				<Select label="State" options={stateOptions} value={stateName} onchange={setState} />
				{#if answers.homeState && citiesInState.length}
					<Select
						label="Closest city"
						options={[NOT_SURE, ...citiesInState.map((m) => m.name)]}
						value={cityName}
						onchange={setCity}
					/>
				{/if}
			</div>
			<div class="mf__row"><Button variant="primary" onclick={next}>Next</Button></div>
		{:else}
			<div class="mf__choices" role="radiogroup" aria-label={question.title}>
				{#each question.choices as c (c.id)}
					<RadioCard
						icon={c.icon}
						title={c.title}
						subtitle={c.subtitle ?? ''}
						selected={answers[question.id] === c.id}
						onselect={() => choose(c.id)}
					/>
				{/each}
			</div>
		{/if}

		<div class="mf__row">
			<Button variant="link" size="compact" onclick={back}>← Back</Button>
			<Button variant="link" size="compact" onclick={() => (mode = 'explore')}
				>Skip to the map</Button
			>
		</div>
	{:else}
		<div class="mf__head">
			<h2 class="mf__title">
				{matches.length}
				{matches.length === 1 ? 'market fits' : 'markets fit'} you
			</h2>
			<div class="mf__row">
				<Button variant="link" size="compact" onclick={startQuestions}>Answer the questions</Button>
				{#if Object.keys(answers).length}
					<Button variant="link" size="compact" onclick={reset}>Start over</Button>
				{/if}
			</div>
		</div>

		<details class="mf__filters" open={!Object.keys(answers).length}>
			<summary>What you’re looking for</summary>
			<div class="mf__pickers">
				{#each filterQuestions as q (q.id)}
					<Select
						label={FILTER_LABEL[q.id]}
						options={[ANY, ...q.choices.map((c) => c.title)]}
						value={titleOf(q, answers[q.id])}
						onchange={(t) => setFilter(q, t)}
					/>
				{/each}
				<Select label="Home state" options={stateOptions} value={stateName} onchange={setState} />
				{#if answers.homeState && citiesInState.length}
					<Select
						label="Closest city"
						options={[NOT_SURE, ...citiesInState.map((m) => m.name)]}
						value={cityName}
						onchange={setCity}
					/>
				{/if}
			</div>
		</details>

		{#if Object.keys(answers).length}
			<p class="mf__note">{answersSummary(answers).join(' · ')}</p>
		{/if}

		{#if matches.length}
			<ol class="mf__matches" aria-label="Best fits">
				{#each shown as x, i (x.market.id)}
					<li>
						<button type="button" class="mf__match" onclick={() => onfocus?.(x.market)}>
							<span class="mf__rank">{i + 1}</span>
							<span class="mf__match-text">
								<span class="mf__match-name">{placeName(x.market)}</span>
								<span class="mf__match-why"
									>Fit {x.fit.toFixed(1)} · {x.reasons.slice(0, 2).join(' · ')}</span
								>
							</span>
						</button>
					</li>
				{/each}
			</ol>
			{#if !showMore && matches.length > TOP}
				<Button variant="outline" size="compact" onclick={() => (showMore = true)}
					>Show {Math.min(matches.length, MORE) - TOP} more</Button
				>
			{/if}
		{:else}
			<p class="mf__note">
				Nothing fits all of that. Try a higher budget, more distance or any size.
			</p>
		{/if}

		<div class="mf__block" aria-label="Your shortlist">
			<h3 class="mf__sub">Your shortlist</h3>
			{#if saved.length}
				<ul class="mf__saved">
					{#each saved as m (m.id)}
						<li>
							<button type="button" class="mf__link" onclick={() => onfocus?.(m)}
								>{placeName(m)}</button
							>
							<Button variant="link" size="compact" onclick={() => toggleSaved(m.id)}>Remove</Button
							>
						</li>
					{/each}
				</ul>
				{#if saved.length > 1}
					<Button variant="tint" size="compact" href={compareHref()}
						>Compare {Math.min(saved.length, 3)} side by side</Button
					>
				{/if}
			{:else}
				<p class="mf__note">Tap a market on the map and save it to build a shortlist.</p>
			{/if}
		</div>

		<div class="mf__block" aria-label="Next steps">
			<h3 class="mf__sub">Next steps</h3>
			<div class="mf__row">
				<Button variant="primary" size="compact" href={links.preapproval}
					>{answers.approved === 'yes' ? 'Check loan options' : 'Get pre-approved'}</Button
				>
				<Button variant="outline" size="compact" href={links.agent}
					>Find an investor-friendly agent</Button
				>
			</div>
			<p class="mf__fine">
				Pre-approval through The One Brokerage. {COMPANY_NOTE}
				{LENDING_NOTICE}
			</p>
		</div>
	{/if}
</section>

<style>
	.mf {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.mf__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.mf__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
	}
	.mf__note,
	.mf__count,
	.mf__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mf__note {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.mf__count {
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.mf__row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.75rem;
		align-items: center;
	}
	.mf__head {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.mf__choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.5rem;
	}
	.mf__pickers {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 0.75rem;
		padding-top: 0.5rem;
	}
	.mf__pickers :global(.rt-select__menu) {
		max-height: 18rem;
		overflow-y: auto;
	}
	.mf__filters summary {
		cursor: pointer;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.mf__matches,
	.mf__saved {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.mf__matches li + li,
	.mf__saved li + li {
		border-top: 1px solid var(--rt-line);
	}
	.mf__match {
		display: flex;
		gap: 0.75rem;
		align-items: flex-start;
		width: 100%;
		padding: var(--rt-space-3) 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.mf__match:hover .mf__match-name {
			color: var(--rt-blue-text);
		}
	}
	.mf__rank {
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		text-align: center;
	}
	.mf__match-text {
		display: flex;
		flex-direction: column;
	}
	.mf__match-name {
		font-weight: var(--rt-title-weight);
	}
	.mf__match-why {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mf__saved li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: var(--rt-space-2) 0;
	}
	.mf__link {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
		cursor: pointer;
		text-align: left;
	}
	.mf__block {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--rt-line);
	}
</style>

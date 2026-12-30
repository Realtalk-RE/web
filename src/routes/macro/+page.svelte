<script>
	import { onMount } from 'svelte';
	import LineStat from '#lib/components/LineStat/LineStat.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import QuestionCard from '#lib/components/QuestionCard/QuestionCard.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import ViewTabs from '#lib/components/ViewTabs/ViewTabs.svelte';
	import MacroHead from '#lib/macro/MacroHead.svelte';
	import { bigPicture, loadAnswers, questionsWith, saveAnswers } from '#lib/macro/macro.js';
	import { KEY_NUMBERS } from '#lib/macro/sample.js';

	const RANGES = [
		{ id: '3m', label: '3M' },
		{ id: '1y', label: '1Y' },
		{ id: '5y', label: '5Y' }
	];

	let range = $state('1y');
	let answers = $state({});

	const charts = $derived(bigPicture(range));
	const questions = $derived(questionsWith(answers));

	function answer(id, choice) {
		answers = { ...answers, [id]: choice };
		saveAnswers(localStorage, answers);
	}

	onMount(() => {
		answers = loadAnswers(localStorage);
	});
</script>

<section class="charts">
	<MacroHead title="The big picture">
		<ViewTabs
			options={RANGES}
			active={range}
			onchange={(next) => (range = next)}
			label="Time range"
		/>
	</MacroHead>
	<div class="charts__pair">
		{#each charts as chart (chart.title)}
			<LineStat {...chart} />
		{/each}
	</div>
</section>

<section class="stack">
	<SectionHead title="What do you think?" />
	<div class="questions">
		{#each questions as { id, ...question } (id)}
			<QuestionCard {...question} onanswer={(choice) => answer(id, choice)} />
		{/each}
	</div>
</section>

<section class="stack">
	<SectionHead title="Key numbers" />
	<div class="numbers">
		{#each KEY_NUMBERS as row (row.title)}
			<ListRow {...row} amountSub="past year" />
		{/each}
	</div>
</section>

<style>
	.charts,
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.charts__pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--rt-space-6) var(--rt-space-7);
	}
	.questions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		gap: var(--rt-space-3);
	}
	.numbers {
		--rt-meta-size: var(--rt-paragraph-small-size);
		--rt-meta-line: var(--rt-paragraph-small-line);
	}
	.numbers :global(.rt-list-row) {
		padding-block: var(--rt-space-3);
	}
</style>

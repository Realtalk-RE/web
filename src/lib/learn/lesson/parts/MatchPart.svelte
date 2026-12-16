<script>
	import QuizOption from '#lib/components/QuizOption/QuizOption.svelte';
	import { shuffle } from '../format.js';
	import { play } from '#lib/feedback/sound.js';

	let { step, onready, onmistake, seed } = $props();

	const left = $derived(
		shuffle(
			step.pairs.map(([term]) => term),
			`${seed}-l`
		)
	);
	const right = $derived(
		shuffle(
			step.pairs.map(([, meaning]) => meaning),
			`${seed}-r`
		)
	);
	const answer = $derived(new Map(step.pairs));

	let pickedTerm = $state('');
	let pickedMeaning = $state('');
	let matched = $state([]);
	let miss = $state([]);

	function attempt() {
		if (!pickedTerm || !pickedMeaning) return;
		if (answer.get(pickedTerm) === pickedMeaning) {
			matched = [...matched, pickedTerm];
			play('correct');
			if (matched.length === step.pairs.length) onready(true);
		} else {
			miss = [pickedTerm, pickedMeaning];
			play('wrong');
			onmistake?.();
			setTimeout(() => (miss = []), 420);
		}
		pickedTerm = '';
		pickedMeaning = '';
	}

	function pickTerm(term) {
		if (matched.includes(term)) return;
		pickedTerm = term;
		play('pick');
		attempt();
	}

	function pickMeaning(meaning) {
		if ([...answer].some(([t, m]) => m === meaning && matched.includes(t))) return;
		pickedMeaning = meaning;
		play('pick');
		attempt();
	}

	const meaningDone = (meaning) =>
		[...answer].some(([t, m]) => m === meaning && matched.includes(t));

	export function check() {
		return matched.length === step.pairs.length;
	}

	export function reveal() {
		matched = step.pairs.map(([term]) => term);
		onready(true);
	}
</script>

<div class="match">
	<div class="match__col" role="group" aria-label="Terms">
		{#each left as term (term)}
			<QuizOption
				variant="term"
				label={term}
				state={matched.includes(term)
					? 'right'
					: miss[0] === term
						? 'wrong'
						: pickedTerm === term
							? 'picked'
							: 'idle'}
				disabled={matched.includes(term)}
				onpick={() => pickTerm(term)}
			/>
		{/each}
	</div>
	<div class="match__col" role="group" aria-label="Meanings">
		{#each right as meaning (meaning)}
			<QuizOption
				variant="meaning"
				label={meaning}
				state={meaningDone(meaning)
					? 'right'
					: miss[1] === meaning
						? 'wrong'
						: pickedMeaning === meaning
							? 'picked'
							: 'idle'}
				disabled={meaningDone(meaning)}
				onpick={() => pickMeaning(meaning)}
			/>
		{/each}
	</div>
</div>

<style>
	.match {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--rt-space-3);
	}
	.match__col {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
</style>

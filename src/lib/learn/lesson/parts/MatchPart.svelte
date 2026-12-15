<script>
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
			<button
				type="button"
				class="match__item term"
				class:on={pickedTerm === term}
				class:done={matched.includes(term)}
				class:miss={miss[0] === term}
				disabled={matched.includes(term)}
				aria-pressed={pickedTerm === term}
				onclick={() => pickTerm(term)}>{term}</button
			>
		{/each}
	</div>
	<div class="match__col" role="group" aria-label="Meanings">
		{#each right as meaning (meaning)}
			<button
				type="button"
				class="match__item"
				class:on={pickedMeaning === meaning}
				class:done={meaningDone(meaning)}
				class:miss={miss[1] === meaning}
				disabled={meaningDone(meaning)}
				aria-pressed={pickedMeaning === meaning}
				onclick={() => pickMeaning(meaning)}>{meaning}</button
			>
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
	.match__item {
		flex: 1;
		min-height: 3rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: left;
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			background-color var(--rt-motion) ease,
			opacity var(--rt-motion) ease;
	}
	.term {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	@media (hover: hover) {
		.match__item:hover:not(:disabled) {
			background: var(--rt-motion-tint);
		}
	}
	.match__item:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.on {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 6%, var(--rt-paper));
	}
	.done {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
		color: var(--rt-ink);
		cursor: default;
	}
	.miss {
		border-color: var(--rt-error);
	}
	@media (prefers-reduced-motion: no-preference) {
		.done {
			animation: boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.miss {
			animation: shake var(--rt-motion-slow) ease;
		}
	}
	@keyframes boop {
		40% {
			scale: 1.04;
		}
	}
	@keyframes shake {
		20% {
			translate: -6px 0;
		}
		40% {
			translate: 5px 0;
		}
		60% {
			translate: -3px 0;
		}
	}
</style>

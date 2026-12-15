<script>
	/**
	 * RealTalk CalculatorNextSteps — canvas artboard N4b, "next steps on top". After a result,
	 * four plain questions, one at a time: "Next steps" in Title with "Question 3 of 4", the
	 * progress bars, each answered question (Ink 2) with its answer (600) — an "Estimated" tag
	 * and our assumption when the answer was "I don't know" — then the current question on a
	 * Wash Squircle 32 with answer chips (and a $ field with Next when it takes a number).
	 * When all four are in: a verdict and a numbered three-step plan on the accent wash,
	 * with Copy plan, a plain-English version, and Start over.
	 */
	import Button from '../Button/Button.svelte';
	import Tag from '../Tag/Tag.svelte';
	import CalculatorProgress from './CalculatorProgress.svelte';
	import { isUnsure, nextStepPlan, nextStepQuestions } from './cashFlow.js';

	let {
		values = {},
		questions = nextStepQuestions,
		answers = $bindable([]), // [{ answer, estimated }]
		oncopy,
		onsend
	} = $props();

	const uid = $props.id();
	let draft = $state('');
	const asking = $derived(questions[answers.length]);
	const plan = $derived(asking ? null : nextStepPlan(values, answers));

	function answer(text, estimated) {
		answers = [...answers, { answer: text, estimated }];
		draft = '';
	}

	function submit() {
		if (draft) answer(`$${Number(draft).toLocaleString('en-US')}/mo`, false);
	}
</script>

<section class="rt-next-steps" aria-labelledby="rt-next-steps-{uid}">
	<div class="rt-next-steps__head">
		<h2 id="rt-next-steps-{uid}">Next steps</h2>
		<span class="rt-next-steps__progress">
			{asking ? `Question ${answers.length + 1} of ${questions.length}` : 'Done'}
		</span>
	</div>
	<CalculatorProgress total={questions.length} reached={answers.length} />

	{#each answers as done, i (i)}
		<div class="rt-next-steps__done">
			<div class="rt-next-steps__qa">
				<span class="rt-next-steps__q">{questions[i].question}</span>
				<b>{done.answer}</b>
			</div>
			{#if done.estimated}
				<span class="rt-next-steps__estimate">
					<Tag kind="accent" label="Estimated" />{questions[i].estimate ?? ''}
				</span>
			{/if}
		</div>
	{/each}

	{#if asking}
		<div class="rt-next-steps__ask">
			<b class="rt-next-steps__question">{asking.question}</b>
			{#if asking.input}
				<div class="rt-next-steps__entry">
					<label class="rt-next-steps__hidden" for="rt-next-steps-input-{uid}"
						>{asking.question}</label
					>
					<input
						id="rt-next-steps-input-{uid}"
						class="rt-next-steps__input"
						placeholder={asking.placeholder}
						inputmode="decimal"
						value={draft}
						oninput={(event) => {
							draft = event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 6);
							event.currentTarget.value = draft;
						}}
						onkeydown={(event) => {
							if (event.key !== 'Enter' || !draft) return;
							event.preventDefault();
							submit();
						}}
					/>
					<Button variant="secondary" disabled={!draft} onclick={submit}>Next</Button>
				</div>
			{/if}
			<div class="rt-next-steps__chips">
				{#each asking.answers as label (label)}
					<Button variant="outline" size="compact" onclick={() => answer(label, isUnsure(label))}>
						{label}
					</Button>
				{/each}
			</div>
		</div>
	{:else if plan}
		<div class="rt-next-steps__plan">
			<b class="rt-next-steps__question">{plan.verdict}</b>
			<ol>
				{#each plan.steps as step, i (i)}
					<li><span class="rt-next-steps__n" aria-hidden="true">{i + 1}</span>{step}</li>
				{/each}
			</ol>
			<div class="rt-next-steps__actions">
				{#if oncopy}<Button variant="secondary" size="compact" onclick={oncopy}>Copy plan</Button
					>{/if}
				{#if onsend}<Button variant="outline" size="compact" onclick={onsend}
						>Send plain-English version</Button
					>{/if}
				<span class="rt-next-steps__restart">
					<Button variant="link" size="compact" onclick={() => (answers = [])}>Start over</Button>
				</span>
			</div>
		</div>
	{/if}
</section>

<style>
	.rt-next-steps {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-next-steps__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.rt-next-steps__head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-next-steps__progress {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-next-steps__done {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-next-steps__qa {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-next-steps__q {
		color: var(--rt-ink-2);
	}
	.rt-next-steps__qa b {
		font-weight: 600;
	}
	.rt-next-steps__estimate {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Squircle 32 = Squircle 40 − 8px. */
	.rt-next-steps__ask,
	.rt-next-steps__plan {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: var(--rt-space-5);
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-next-steps__ask {
		background: var(--rt-wash);
	}
	.rt-next-steps__plan {
		background: var(--rt-screen-tint), var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	.rt-next-steps__question {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-next-steps__entry {
		display: flex;
		gap: 0.5rem;
	}
	.rt-next-steps__input {
		flex: 1;
		min-width: 0;
		height: 3rem;
		box-sizing: border-box;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		outline: none;
		font: inherit;
		color: var(--rt-ink);
	}
	.rt-next-steps__input::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-next-steps__input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-next-steps__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.rt-next-steps__chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.rt-next-steps__plan ol {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-next-steps__plan li {
		display: flex;
		gap: 0.75rem;
	}
	.rt-next-steps__n {
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		font-size: var(--rt-meta-size);
		line-height: 1.75rem;
		font-weight: 600;
		text-align: center;
	}

	.rt-next-steps__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding-top: 0.25rem;
	}
	.rt-next-steps__restart {
		margin-left: auto;
	}
</style>

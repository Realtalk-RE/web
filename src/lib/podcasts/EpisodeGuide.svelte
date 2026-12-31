<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmailSignup from './EmailSignup.svelte';
	import { calculatorHref, clock } from './listen.js';
	import { LENDING_NOTICE } from '#lib/companies.js';

	let { guide, onseek } = $props();
</script>

<div class="guide">
	<section id="summary" class="guide__part" aria-label="Summary">
		<SectionHead title="Summary" />
		{#each guide.summary as paragraph, i (i)}<p>{paragraph}</p>{/each}
	</section>

	<section class="guide__part" aria-label="Key numbers">
		<SectionHead title="Key numbers" />
		<FigureList figures={guide.numbers} />
	</section>

	<section class="guide__part" aria-label={guide.calculator.name}>
		<SectionHead title="Run your own numbers" />
		<p>{guide.calculator.why}</p>
		<div>
			<Button variant="primary" href={calculatorHref(guide.calculator, guide.id)}>
				Open the {guide.calculator.name} calculator
			</Button>
		</div>
	</section>

	<section class="guide__part" aria-label="Timestamps">
		<SectionHead title="Timestamps" />
		<div>
			{#each guide.chapters as chapter (chapter.at)}
				<ListRow
					title={chapter.label}
					amount={clock(chapter.at)}
					onclick={() => onseek(chapter.at)}
				/>
			{/each}
		</div>
	</section>

	<section class="guide__part" aria-label="Email signup">
		<SectionHead title="Get the next one by email" />
		<EmailSignup />
	</section>

	<section class="guide__part" aria-label="Transcript">
		<SectionHead title="Transcript" />
		<details class="guide__transcript">
			<summary>Read the transcript</summary>
			<p>Made automatically by Riverside, so some words may be wrong.</p>
			{#each guide.transcript as turn, i (i)}
				<p>
					{#if turn.speaker}<b>{turn.speaker}:</b>{/if}
					{turn.text}
				</p>
			{/each}
		</details>
	</section>

	<p class="guide__fine">
		Educational only, not financial advice. Figures are as stated on the day of the episode.
		{LENDING_NOTICE}
	</p>
</div>

<style>
	.guide {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		max-width: var(--rt-width-read);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.guide__part {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		scroll-margin-top: var(--rt-space-7);
	}
	.guide__part :global(.rt-section-head) {
		padding: 0;
	}
	.guide p {
		margin: 0;
	}
	.guide__transcript summary {
		cursor: pointer;
		color: var(--rt-blue-text);
		font-weight: var(--rt-title-weight);
	}
	.guide__transcript p {
		padding-top: var(--rt-space-3);
		color: var(--rt-ink-2);
	}
	.guide .guide__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

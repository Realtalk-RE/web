<script>
	/**
	 * RealTalk Calculator — canvas artboards N4a / N4b, the cash flow calculator under the
	 * masthead. A 760px column drawn in Line (no top edge, Squircle 24 at the foot): the
	 * "Analyze › Cash flow" trail, then — once someone asks for help — Next steps on top, then
	 * the home being run (56px photo, title, where it came from, Edit numbers) over either
	 * the questions one at a time (CalculatorStep) or the result (CalculatorResult).
	 * Running the last question shows the result and counts a run; Edit numbers starts over.
	 * The math lives in ./cashFlow.js and ./calculators.js so native apps can mirror it. Pass
	 * `calculator` (one of ./calculators.js) to run cap rate, BRRRR and the rest; left unset it
	 * runs cash flow. "Help me with next steps" only shows for calculators that have a plan.
	 */
	import Button from '../Button/Button.svelte';
	import CalculatorStep from './CalculatorStep.svelte';
	import CalculatorResult from './CalculatorResult.svelte';
	import CalculatorNextSteps from './CalculatorNextSteps.svelte';
	import { cashFlow } from './cashFlow.js';
	import { calculators } from './calculators.js';

	let {
		calculator = calculators[0],
		section = 'Analyze',
		sectionHref = '#',
		name = 'Cash flow',
		image = '',
		title = '',
		source = '', // e.g. "From dana_flips’ post · listed $412,500"
		stepping = $bindable(false),
		step = $bindable(0),
		values = $bindable({}),
		runs = $bindable(1),
		helping = $bindable(false),
		answers = $bindable([]),
		note = $bindable(''),
		posted = $bindable(false),
		avatarSrc = '',
		cityLabel = '',
		forumName = '',
		sourcesLabel = '',
		sourcesHref = '#',
		postHref = '#',
		oncopy,
		onsend,
		onpost, // (note, result) => Promise<boolean> | boolean; leave unset to hide the Post panel
		onrun // () => Promise<boolean> | boolean; return false to keep the result hidden (paywall)
	} = $props();

	const result = $derived(cashFlow(values));
	const summary = $derived(calculator.run(values));

	function edit() {
		stepping = true;
		step = 0;
		helping = false;
		answers = [];
	}

	async function run() {
		if (onrun && (await onrun()) === false) return;
		stepping = false;
		runs += 1;
		posted = false;
	}
</script>

<main class="rt-calculator">
	<nav class="rt-calculator__trail" aria-label="Breadcrumb">
		<a href={sectionHref}>{section}</a><span aria-hidden="true">›</span><b aria-current="page"
			>{name}</b
		>
	</nav>

	{#if helping}
		<div class="rt-calculator__part">
			<CalculatorNextSteps {values} bind:answers {oncopy} {onsend} />
		</div>
	{/if}

	<section class="rt-calculator__part" aria-label="{name} calculator">
		<div class="rt-calculator__subject">
			{#if image}<img src={image} alt="" />{/if}
			<span class="rt-calculator__about">
				<b>{title}</b>
				{#if source}<span>{source}</span>{/if}
			</span>
			{#if !stepping}
				<Button variant="outline" size="small" onclick={edit}>Edit numbers</Button>
			{/if}
		</div>

		{#if stepping}
			<CalculatorStep steps={calculator.steps} bind:step bind:values onrun={run} />
		{:else}
			<CalculatorResult
				{result}
				{summary}
				{runs}
				{sourcesLabel}
				{sourcesHref}
				{avatarSrc}
				{cityLabel}
				{forumName}
				{postHref}
				{posted}
				bind:note
				onpost={onpost
					? async () => {
							if ((await onpost(note, result)) !== false) posted = true;
						}
					: undefined}
			/>
			{#if !helping && calculator.nextSteps}
				<span>
					<Button variant="secondary" onclick={() => (helping = true)}
						>Help me with next steps</Button
					>
				</span>
			{/if}
		{/if}
	</section>
</main>

<style>
	.rt-calculator {
		display: flex;
		flex-direction: column;
		max-width: 47.5rem;
		margin: 0 auto;
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calculator__trail {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 1.25rem 1.75rem;
		color: var(--rt-ink-2);
	}
	.rt-calculator__trail a {
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	.rt-calculator__trail a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-calculator__trail b {
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-calculator__part {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: 1.75rem;
		border-top: 1px solid var(--rt-line);
	}

	.rt-calculator__subject {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	/* An 18px corner on a 56px photo: Squircle 24 − 6px. */
	.rt-calculator__subject img {
		width: 3.5rem;
		height: 3.5rem;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.375rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-calculator__about {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.rt-calculator__about b {
		font-weight: 600;
	}
	.rt-calculator__about span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

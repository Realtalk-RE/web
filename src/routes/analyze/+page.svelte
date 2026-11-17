<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { findCalculator } from '#lib/components/Calculator/calculators.js';
	import { chooser, checks, assumptions, leftOut } from '#lib/analyze/guide.js';

	const groups = chooser.map((group) => ({
		...group,
		calculators: group.pick.map(findCalculator)
	}));
</script>

<svelte:head>
	<title>Analyze · RealTalk</title>
</svelte:head>

<PageSheet
	title="Analyze"
	intro="Run a deal’s numbers one question at a time. Pick the question you’re asking and we’ll point you to the right calculator."
>
	{#each groups as group (group.question)}
		<section class="analyze__group">
			<SectionHead title={group.question} />
			<p class="analyze__when">{group.when}</p>
			<div class="analyze__calculators">
				{#each group.calculators as calculator (calculator.id)}
					<CalculatorTile
						href="/analyze/{calculator.id}"
						name={calculator.name}
						note={calculator.note}
						icon={calculator.icon}
					/>
				{/each}
			</div>
			{#if group.tip}<p class="analyze__tip">{group.tip}</p>{/if}
		</section>
	{/each}

	<div class="analyze__pair">
		<Card>
			<section class="analyze__card">
				<SectionHead title="Check these before you trust a number" />
				<ol class="analyze__checks">
					{#each checks as check (check.title)}
						<li>
							<b>{check.title}</b>
							<span>{check.body}</span>
						</li>
					{/each}
				</ol>
			</section>
		</Card>
		<Card>
			<section class="analyze__card">
				<SectionHead title="What we assume when you skip a box" />
				<p class="analyze__when">
					These are our assumptions, not market data. Anything we assume shows on your receipt.
				</p>
				<FigureList figures={assumptions} />
				<p class="analyze__when">{leftOut}</p>
			</section>
		</Card>
	</div>

	<Card>
		<section class="analyze__doors">
			<span class="analyze__doors-icon"><Icon name="briefcase" size={24} /></span>
			<div class="analyze__doors-words">
				<SectionHead title="Already own a few doors?" level={2} />
				<p class="analyze__when">
					Add each home’s rent, mortgage and costs to see what you clear every month across all of
					them. Only you can see it.
				</p>
			</div>
			<Button variant="secondary" href="/portfolio">See my doors</Button>
		</section>
	</Card>
</PageSheet>

<style>
	.analyze__group {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.analyze__group :global(.rt-section-head) {
		padding: 0;
	}
	.analyze__when,
	.analyze__tip {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.analyze__tip {
		color: var(--rt-ink);
	}
	.analyze__calculators {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: 0.75rem;
	}
	.analyze__pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 1.5rem;
	}
	.analyze__card {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.analyze__card :global(.rt-section-head) {
		padding: 0;
	}
	.analyze__checks {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.analyze__checks li {
		display: flex;
		flex-direction: column;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.analyze__checks span {
		color: var(--rt-ink-2);
	}
	.analyze__doors {
		display: flex;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.analyze__doors-icon {
		display: inline-flex;
		color: var(--rt-blue-text);
	}
	.analyze__doors-words {
		flex: 1;
		min-width: 14rem;
	}
	.analyze__doors-words :global(.rt-section-head) {
		padding: 0 0 0.25rem;
	}
</style>

<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { portfolioStrategies } from '#lib/calculators/portfolio.js';
</script>

<svelte:head>
	<title>Build a Portfolio · RealTalk</title>
</svelte:head>

<PageSheet
	title="Build a Portfolio"
	intro="Pick a way to grow. We’ll show how it adds up, one house at a time."
>
	<section class="portfolio">
		<SectionHead title="Ways to build" level={2} />
		{#each portfolioStrategies as strategy (strategy.id)}
			<Card padding="1.5rem">
				<div class="portfolio__card">
					<div class="portfolio__head">
						<h3>{strategy.name}</h3>
						{#if strategy.status}<Tag kind="accent" label={strategy.status} />{/if}
					</div>
					<p class="portfolio__pitch">{strategy.pitch}</p>
					<ol class="portfolio__steps">
						{#each strategy.steps as s (s)}
							<li>{s}</li>
						{/each}
					</ol>
					{#if strategy.tryNow}
						<div class="portfolio__actions">
							<Button variant="primary" href={strategy.tryNow.href}>{strategy.tryNow.label}</Button>
						</div>
					{/if}
				</div>
			</Card>
		{/each}
	</section>
</PageSheet>

<style>
	.portfolio {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.portfolio :global(.rt-section-head) {
		padding: 0;
	}
	.portfolio__card {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.portfolio__head {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.portfolio__head h3 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.portfolio__pitch,
	.portfolio__steps {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.portfolio__steps {
		padding-left: var(--rt-space-5);
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.portfolio__actions {
		display: flex;
	}
</style>

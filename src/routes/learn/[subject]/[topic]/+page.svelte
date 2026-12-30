<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { isOffered } from '../../../analyze/cashFlowHref.js';
	import { findCalculator } from '#lib/calculators/index.js';
	import { GUIDES } from '#lib/guides.js';
	import { DRAFT_NOTE, OUTLINE_NOTE, subjectFor, topicIn } from '#lib/learn/library.js';

	let { data } = $props();

	const subject = $derived(subjectFor(data.subjectId));
	const topic = $derived(topicIn(subject, data.topicId));
	const index = $derived(subject.topics.findIndex((t) => t.id === topic.id));
	const prev = $derived(subject.topics[index - 1]);
	const next = $derived(subject.topics[index + 1]);
	const sections = $derived(topic.sections ?? []);
	const tools = $derived(
		(topic.calculators ?? []).filter(isOffered).map(findCalculator).filter(Boolean)
	);
	const guide = $derived(GUIDES.find((g) => g.id === topic.guide) ?? null);
</script>

<Seo title="{topic.name} · {subject.name}" description={topic.summary ?? topic.note} />

<PageSheet title={topic.name} intro={topic.summary ?? topic.note}>
	<article class="topic">
		<Button variant="link" size="compact" href="/learn/{subject.id}">← {subject.name}</Button>

		{#if sections.length}
			<Tag label={DRAFT_NOTE} />
			{#each sections as s (s.title)}
				<section aria-label={s.title}>
					<SectionHead title={s.title} level={2} size="title" />
					<ul class="topic__points">
						{#each s.points as p, i (i)}
							<li>
								{#if typeof p === 'string'}{p}{:else if p.href.startsWith('http')}<a
										href={p.href}
										target="_blank"
										rel="noopener">{p.label}</a
									>{:else}<a href={p.href}>{p.label}</a>{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		{:else}
			<EmptyState icon={topic.icon} title="Coming soon" note={OUTLINE_NOTE} />
		{/if}

		{#if tools.length}
			<section aria-label="Run the numbers">
				<SectionHead title="Run the numbers" level={2} size="title" />
				<ul class="topic__tools">
					{#each tools as c (c.id)}
						<li>
							<CategoryTile icon={c.icon} label={c.name} count={c.note} href="/analyze/{c.id}" />
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if topic.tool}
			<section aria-label="Try it">
				<SectionHead title="Try it" level={2} size="title" />
				<Button variant="primary" href={topic.tool.href}>{topic.tool.label} →</Button>
			</section>
		{/if}

		{#if guide}
			<section aria-label="Free guide">
				<SectionHead title="Free guide" level={2} size="title" />
				<CategoryTile icon="download" label={guide.title} count={guide.note} href="/guides" />
			</section>
		{/if}

		{#if subject.disclaimer}<p class="topic__disclaimer">{subject.disclaimer}</p>{/if}

		<nav class="topic__nav" aria-label="More topics">
			{#if prev}
				<Button variant="outline" size="compact" href="/learn/{subject.id}/{prev.id}">
					← {prev.name}
				</Button>
			{/if}
			{#if next}
				<Button variant="outline" size="compact" href="/learn/{subject.id}/{next.id}">
					{next.name} →
				</Button>
			{/if}
		</nav>
	</article>
</PageSheet>

<style>
	.topic {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-6);
		max-width: var(--rt-width-wide);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.topic section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.topic__points {
		margin: 0;
		padding-left: var(--rt-space-5);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.topic__tools {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--rt-space-4);
	}
	.topic__tools :global(.rt-category-tile) {
		height: 100%;
	}
	.topic__nav {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3);
	}
	.topic__disclaimer {
		margin: 0;
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

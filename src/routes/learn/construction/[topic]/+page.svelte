<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { COST, TOPICS, WHO, topicFor } from '#lib/learn/construction.js';

	let { data } = $props();

	const topic = $derived(topicFor(data.topicId));
	const index = $derived(TOPICS.findIndex((t) => t.id === topic.id));
	const prev = $derived(TOPICS[index - 1]);
	const next = $derived(TOPICS[index + 1]);
</script>

<Seo title="{topic.name} · Construction" description={topic.summary} />

<PageSheet title={topic.name} intro={topic.summary}>
	<article class="topic">
		<Button variant="link" size="compact" href="/learn/construction">← Construction</Button>

		<section aria-label="How it works">
			<SectionHead title="How it works" level={2} size="title" />
			{#each topic.how as p, i (i)}<p class="topic__p">{p}</p>{/each}
		</section>

		<div class="topic__pair">
			<section aria-label="Know the words">
				<SectionHead title="Know the words" level={2} size="title" />
				<dl class="topic__terms">
					{#each topic.parts as [term, meaning] (term)}
						<div>
							<dt>{term}</dt>
							<dd>{meaning}</dd>
						</div>
					{/each}
				</dl>
			</section>

			{#if topic.lifespans?.length}
				<section aria-label={topic.lifespanTitle ?? 'How long it lasts'}>
					<SectionHead title={topic.lifespanTitle ?? 'How long it lasts'} level={2} size="title" />
					<Card padding="var(--rt-space-5)">
						<FigureList figures={topic.lifespans} />
					</Card>
					<p class="topic__fine">
						{topic.lifespanNote ??
							'Typical ranges. Climate, install quality and upkeep move them. Ask the seller for ages and receipts.'}
					</p>
				</section>
			{/if}
		</div>

		<section aria-label={topic.flagsTitle ?? 'Red flags on a walkthrough'}>
			<SectionHead
				title={topic.flagsTitle ?? 'Red flags on a walkthrough'}
				level={2}
				size="title"
			/>
			<ul class="topic__flags">
				{#each topic.redFlags as flag (flag)}
					<li><span class="topic__flag-icon"><Icon name="eye" size={18} /></span>{flag}</li>
				{/each}
			</ul>
		</section>

		{#if topic.repairs?.length}
			<section aria-label={topic.repairsTitle ?? 'Common repairs'}>
				<SectionHead title={topic.repairsTitle ?? 'Common repairs'} level={2} size="title" />
				<ul class="topic__repairs">
					{#each topic.repairs as r (r.name)}
						<li>
							<Card padding="var(--rt-space-5)">
								<div class="repair">
									<h3 class="repair__name">{r.name}</h3>
									<p class="repair__note">{r.note}</p>
									<div class="repair__tags">
										<Tag label={WHO[r.who]} kind={r.who === 'pro' ? 'accent' : 'plain'} />
										<span class="repair__cost" title={COST[r.cost].note}>
											<b>{COST[r.cost].mark}</b> · {COST[r.cost].note}
										</span>
									</div>
								</div>
							</Card>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		<section aria-label="For your deal">
			<SectionHead title="For your deal" level={2} size="title" />
			<ul class="topic__tips">
				{#each topic.tips as tip (tip)}<li>{tip}</li>{/each}
			</ul>
		</section>

		<p class="topic__safety">
			This is general information to help you understand a property, not advice for a specific
			house. Gas, electrical, structural and roof work can be dangerous and usually needs a permit
			and a licensed contractor. Check your city’s rules and get an inspection before you buy.
		</p>

		<nav class="topic__nav" aria-label="More topics">
			{#if prev}
				<Button variant="outline" size="compact" href="/learn/construction/{prev.id}">
					← {prev.name}
				</Button>
			{/if}
			{#if next}
				<Button variant="outline" size="compact" href="/learn/construction/{next.id}">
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
		gap: 2rem;
		max-width: var(--rt-width-wide);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.topic section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
	}
	.topic__p,
	.topic__fine,
	.topic__safety {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.topic__fine,
	.topic__safety {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.topic__safety {
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
	}
	.topic__pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 2rem;
		width: 100%;
	}
	.topic__terms {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.topic__terms dt {
		font-weight: var(--rt-title-weight);
	}
	.topic__terms dd {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.topic__flags,
	.topic__tips,
	.topic__repairs {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.topic__flags li {
		display: flex;
		gap: var(--rt-space-3);
		align-items: flex-start;
	}
	.topic__flag-icon {
		flex: none;
		display: inline-flex;
		padding-top: 0.125rem;
		color: var(--rt-blue-text);
	}
	.topic__tips {
		padding-left: var(--rt-space-5);
		list-style: disc;
	}
	.topic__repairs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1rem;
		width: 100%;
	}
	.repair {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.repair__name {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.repair__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.repair__tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		margin-top: auto;
	}
	.repair__cost {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.topic__nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
</style>

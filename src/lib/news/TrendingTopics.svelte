<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { listTrending } from '#lib/news/trending.js';

	let topics = $state([]);

	$effect(() => {
		listTrending().then((list) => (topics = list));
	});

	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
</script>

{#if topics.length}
	<section class="trending" aria-label="Trending now">
		<SectionHead title="Trending now" href="/forums" />
		<p class="trending__note">
			The stories investors are talking about today. Pick one and weigh in.
		</p>
		<ul class="trending__list">
			{#each topics as topic, i (topic.id)}
				<li>
					<Card>
						<div class="topic">
							<span class="topic__rank">#{i + 1}</span>
							<h3 class="topic__label">{topic.label}</h3>
							{#if topic.why}<p class="topic__why">{topic.why}</p>{/if}
							{#if topic.question}<p class="topic__question">{topic.question}</p>{/if}
							<p class="topic__meta">
								{count(topic.stories.length, 'story')} · {count(topic.comments, 'comment')}
							</p>
							<div class="topic__actions">
								<Button variant="primary" size="compact" href={topic.threadHref}>
									Join the discussion
								</Button>
								{#if topic.stories[0]}
									<Button variant="link" size="compact" href={topic.stories[0].href}>
										Read the story
									</Button>
								{/if}
							</div>
						</div>
					</Card>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.trending {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.trending__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.trending__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--rt-space-4);
	}
	.trending__list :global(.rt-card) {
		height: 100%;
	}
	.topic {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		height: 100%;
	}
	.topic__rank {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.topic__label {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.topic__why,
	.topic__question {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.topic__why {
		color: var(--rt-ink-2);
	}
	.topic__question {
		font-weight: var(--rt-title-weight);
	}
	.topic__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.topic__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
		margin-top: auto;
	}
</style>

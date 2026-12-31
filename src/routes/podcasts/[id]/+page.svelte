<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import { seek, stage } from '#lib/brief/player.svelte.js';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import ArticleCard from '#lib/components/ArticleCard/ArticleCard.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import { relatedArticles } from '#lib/podcasts/youtube.js';
	import { episodeDealHref } from '#lib/calculators/episodeDeals.js';
	import { listArticles } from '#lib/articles.js';
	import EpisodeGuide from '#lib/podcasts/EpisodeGuide.svelte';
	import { dateLabel, listenLinks } from '#lib/podcasts/listen.js';
	import Discussion from '#lib/forums/Discussion.svelte';
	import {
		listEpisodeReplies,
		listTopPosts,
		relativeTime,
		replyToEpisode
	} from '#lib/forums/api.js';

	let { data } = $props();

	const POST_PREVIEW_CHARS = 140;
	const MORE_EPISODES = 3;
	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${p.comments === 1 ? '1 reply' : `${p.comments} replies`}`;

	let episodes = $state([]);
	let articles = $state([]);
	let posts = $state([]);
	let loading = $state(true);
	let failed = $state(false);

	const id = $derived(page.params.id);
	const guide = $derived(data.guide);
	const fromGuide = $derived(
		guide
			? {
					id: guide.id,
					videoId: guide.id,
					showId: '',
					show: '',
					title: guide.title,
					summary: '',
					date: dateLabel(guide.publishedAt),
					href: `https://www.youtube.com/watch?v=${guide.id}`
				}
			: undefined
	);
	const episode = $derived(episodes.find((e) => e.id === id) ?? fromGuide);
	const listen = $derived(listenLinks({ youtube: episode?.href, apple: guide?.apple }));
	const related = $derived(episode ? relatedArticles(episode, articles) : { items: [] });
	const moreFromShow = $derived(
		episodes.filter((e) => e.showId === episode?.showId && e.id !== id).slice(0, MORE_EPISODES)
	);

	let player = $state();

	function jump(seconds) {
		seek(seconds);
		player?.scrollIntoView({ block: 'center' });
	}

	$effect(() => {
		listEpisodes(ALL_EPISODES)
			.then((list) => (episodes = list))
			.catch(() => (failed = true))
			.finally(() => (loading = false));
		listArticles()
			.then((list) => (articles = list))
			.catch(() => {});
		listTopPosts(4).then((list) => (posts = list));
	});
</script>

<Seo
	title={episode?.title ?? 'Podcast'}
	description={guide?.dek || episode?.summary || (episode ? `${episode.show} on RealTalk` : '')}
/>

{#if loading && !guide}
	<PageSheet title="Podcasts">
		<div class="episode__stage">
			<div class="episode__player episode__player--loading">
				<Skeleton kind="block" label="Loading episode" />
			</div>
			<p class="episode__summary"><Skeleton lines={3} /></p>
			<div class="episode__links">
				<Button variant="tint" href="/analyze">Run your own numbers</Button>
			</div>
		</div>
	</PageSheet>
{:else if !episode}
	<PageSheet title="Podcasts">
		<EmptyState
			fill
			icon="podcasts"
			title={failed ? 'Episodes didn’t load' : 'We can’t find that episode'}
			note={failed
				? 'YouTube didn’t answer. Try again in a minute.'
				: 'It may have been taken down.'}
		>
			{#snippet action()}
				<Button variant="outline" href="/podcasts">All episodes</Button>
			{/snippet}
		</EmptyState>
	</PageSheet>
{:else}
	<PageSheet title={episode.title} intro={[episode.show, episode.date].filter(Boolean).join(' · ')}>
		<div class="episode__stage">
			{#if episode.videoId}
				<div
					class="episode__player"
					bind:this={player}
					role="region"
					aria-label={episode.title}
					use:stage={{
						id: episode.videoId,
						title: episode.title,
						description: episode.summary ?? ''
					}}
				></div>
			{:else}
				<EmptyState
					icon="podcasts"
					title="This episode can’t play here"
					note="Watch it on YouTube."
				>
					{#snippet action()}
						<Button variant="outline" href={episode.href} target="_blank" rel="noopener noreferrer">
							Watch on YouTube
						</Button>
					{/snippet}
				</EmptyState>
			{/if}
			{#if guide?.dek || episode.summary}
				<p class="episode__summary">{guide?.dek || episode.summary}</p>
			{/if}
			<section class="episode__listen" aria-label="Listen on">
				<SectionHead title="Listen on" />
				<div class="episode__links">
					{#each listen as link (link.id)}
						<Button
							variant="outline"
							size="compact"
							href={link.href}
							target="_blank"
							rel="noopener noreferrer">{link.label}</Button
						>
					{/each}
				</div>
			</section>
			<div class="episode__links">
				{#if guide}
					<Button variant="primary" href="#summary">Read the summary</Button>
				{:else if episodeDealHref(episode.id)}
					<Button variant="primary" href={episodeDealHref(episode.id)}>Run this deal</Button>
				{:else}
					<Button variant="tint" href="/analyze">Run your own numbers</Button>
				{/if}
			</div>
		</div>

		{#if guide}
			<EpisodeGuide {guide} onseek={jump} />
		{:else if episode.notes?.length || episode.transcript}
			<div class="episode__extra">
				{#if episode.notes?.length}
					<section aria-label="Show notes">
						<SectionHead title="Show notes" />
						<ul class="episode__notes">
							{#each episode.notes as note, i (i)}<li>{note}</li>{/each}
						</ul>
					</section>
				{/if}
				{#if episode.transcript}
					<details class="episode__transcript">
						<summary>Read the transcript</summary>
						<p>{episode.transcript}</p>
					</details>
				{/if}
			</div>
		{/if}

		<div class="episode__discussion">
			<Discussion
				threadKey={episode.id}
				href="/podcasts/{episode.id}"
				list={(options) => listEpisodeReplies(episode.id, options)}
				publish={(body) => replyToEpisode(episode.id, body)}
				placeholder="Add your comment on this episode"
				emptyTitle="Yours could be the first comment"
				emptyText="Share what you took from this episode."
				label="Comments"
			/>
		</div>

		<div class="episode__around">
			<section class="episode__column" aria-label="Related reading">
				<SectionHead title={related.matched ? 'Related reading' : 'Latest stories'} href="/" />
				{#each related.items as article (article.id)}
					<ArticleCard
						topicLabel={article.topicLabel}
						headline={article.headline}
						dek={article.dek}
						author={article.author}
						time={article.time}
						onclick={() => goto(article.href)}
					/>
				{:else}
					<EmptyState
						icon="today"
						title="No stories yet"
						note="New stories land here as they publish."
					/>
				{/each}
			</section>

			<section class="episode__column" aria-label="Top in forums">
				<SectionHead title="Top in forums" />
				{#each posts as post (post.id)}
					<a class="episode__post" href={`/forums/${post.id}`}>
						<ActivityRow
							avatarSrc={post.avatarSrc}
							handle={post.handle}
							time={relativeTime(post.createdAt)}
							cityLabel={post.cityLabel}
							text={preview(post.body)}
							meta={postMeta(post)}
						/>
					</a>
				{:else}
					<EmptyState
						icon="chat"
						title="No posts yet"
						note="Start the conversation about this episode."
					/>
				{/each}
				<Button variant="secondary" href="#discussion">Join the discussion</Button>
			</section>
		</div>

		{#if moreFromShow.length}
			<section class="episode__more" aria-label="More from {episode.show}">
				<SectionHead title="More from {episode.show}" href="/podcasts?show={episode.showId}" />
				<div class="episode__more-grid">
					{#each moreFromShow as more (more.id)}
						<VideoCard
							variant="tile"
							image={more.image}
							title={more.title}
							duration={more.duration}
							meta={more.date}
							href="/podcasts/{more.id}"
						/>
					{/each}
				</div>
			</section>
		{/if}
	</PageSheet>
{/if}

<style>
	.episode__stage {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-wide);
	}
	.episode__player {
		aspect-ratio: 16 / 9;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
	}
	.episode__player--loading {
		background: none;
		box-shadow: none;
	}
	.episode__summary {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.episode__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.episode__listen {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.episode__listen :global(.rt-section-head) {
		padding: 0;
	}
	.episode__discussion {
		max-width: var(--rt-width-wide);
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
	}
	.episode__around {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		gap: var(--rt-space-6);
		align-items: start;
	}
	@media (max-width: 1023px) {
		.episode__around {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.episode__column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.episode__column :global(.rt-section-head),
	.episode__more :global(.rt-section-head) {
		padding: 0;
	}
	.episode__column > :global(.rt-button) {
		align-self: flex-start;
	}
	.episode__post {
		color: inherit;
		text-decoration: none;
	}
	.episode__more {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.episode__more-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: var(--rt-space-5);
	}
	.episode__extra {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-read);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.episode__notes {
		margin: 0;
		padding-left: var(--rt-space-5);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.episode__transcript summary {
		cursor: pointer;
		color: var(--rt-blue-text);
		font-weight: var(--rt-title-weight);
	}
	.episode__transcript p {
		margin: 0;
		padding-top: var(--rt-space-3);
		white-space: pre-line;
		color: var(--rt-ink-2);
	}
</style>

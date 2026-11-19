<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import * as forums from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import ProfileRail from '#lib/ProfileRail.svelte';
	import { listArticles } from '#lib/articles.js';
	import { STAFF_NAME, STAFF_HANDLE, STAFF_BIO, STAFF_BANNER } from '#lib/staff.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	const wide = viewportVariant(1024);

	let status = $state('loading');
	let articles = $state([]);
	let tab = $state('stories');
	let posts = $state([]);
	let tabLoading = $state(false);

	const TABS = [
		{ id: 'stories', label: 'Stories' },
		{ id: 'posts', label: 'Posts' },
		{ id: 'replies', label: 'Replies' },
		{ id: 'articles', label: 'Articles' }
	];
	const EMPTY_LABELS = {
		posts: 'No posts yet.',
		replies: 'No replies yet.',
		articles: 'No article comments yet.'
	};

	async function selectTab(id) {
		if (id === tab) return;
		tab = id;
		posts = [];
		if (id === 'stories') return;
		tabLoading = true;
		try {
			const result = await forums.getPublicProfile(STAFF_HANDLE, { tab: id });
			if (tab === id) posts = result?.posts ?? [];
		} catch {
			if (tab === id) posts = [];
		} finally {
			if (tab === id) tabLoading = false;
		}
	}

	async function load() {
		status = 'loading';
		try {
			const all = await listArticles();
			articles = all.filter((a) => a.author === STAFF_NAME);
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	$effect(() => {
		load();
	});

	const storiesLabel = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'story' : 'stories'}`;
</script>

<svelte:head>
	<title>{STAFF_NAME} · RealTalk</title>
</svelte:head>

<main class="staff">
	<div class="staff__layout">
		<div class="staff__page">
			<ProfileHeader
				staff
				coverSrc={STAFF_BANNER}
				name={STAFF_NAME}
				handle="@{STAFF_HANDLE}"
				bio={STAFF_BIO}
				meta={[
					...(status === 'ready' ? [{ icon: 'today', label: storiesLabel(articles.length) }] : [])
				]}
				actions={false}
			/>
			<div class="staff__tabs">
				<ProfileTabs tabs={TABS} active={tab} onchange={selectTab} />
			</div>

			{#if tab !== 'stories'}
				<div class="staff__stories">
					{#if tabLoading}
						<Skeleton kind="post" count={2} label="Loading {tab}" />
					{:else}
						{#each posts as p, i (p.id)}
							<PostCard
								avatarSrc={p.avatarSrc}
								handle={p.handle}
								handleHref={profileHref(p.handle)}
								time={forums.relativeTime(p.createdAt)}
								cityLabel={p.cityLabel}
								body={p.body}
								likes={p.likes}
								comments={p.comments}
								reposts={p.reposts}
								shares={p.shares}
								views={p.views}
								divider={i < posts.length - 1}
							/>
						{:else}
							<p class="staff__empty">{EMPTY_LABELS[tab]}</p>
						{/each}
					{/if}
				</div>
			{:else if status === 'loading'}
				<Skeleton kind="post" count={3} label="Loading stories" />
			{:else if status === 'error'}
				<div class="staff__status">
					<p>Could not load stories.</p>
					<div><Button variant="outline" onclick={load}>Try again</Button></div>
				</div>
			{:else}
				<div class="staff__stories">
					{#each articles as story, i (story.id)}
						<Story
							variant={story.image ? 'row' : 'headline'}
							href={story.href}
							kicker={story.topicLabel}
							kickerTone="blue"
							headline={story.headline}
							dek={story.dek}
							image={story.image}
							imageAlt={story.imageAlt}
							author={story.outlet}
							time={story.time}
							divider={i > 0}
						/>
					{:else}
						<EmptyState
							icon="today"
							title="No stories yet"
							note="New stories land here as they publish."
						/>
					{/each}
				</div>
			{/if}
		</div>
		{#if wide.variant === 'desktop'}
			<div class="staff__rail"><ProfileRail exclude={STAFF_HANDLE} /></div>
		{/if}
	</div>
</main>

<style>
	.staff {
		max-width: 100rem;
		margin: 0 auto;
		padding: 0 0 4rem;
	}
	.staff__tabs {
		margin-top: 1rem;
	}
	.staff__stories {
		padding: 1.5rem 2rem 0;
	}
	.staff__empty {
		margin: 0;
		padding: 2rem 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.staff__status {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 3rem 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.staff__status p {
		margin: 0;
	}
	.staff__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.staff__rail {
		padding-top: 1rem;
	}
	@media (min-width: 1024px) {
		.staff__layout {
			grid-template-columns: minmax(0, 1fr) 22rem;
			gap: 2rem;
			padding-right: 2rem;
			align-items: start;
		}
	}
</style>

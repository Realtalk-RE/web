<script>
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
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
	import { STAFF_NAME, STAFF_HANDLE, STAFF_BIO } from '#lib/staff.js';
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
				name={STAFF_NAME}
				handle="@{STAFF_HANDLE}"
				bio={STAFF_BIO}
				meta={status === 'error'
					? []
					: [
							{
								icon: 'today',
								label: storiesLabel(articles.length),
								loading: status === 'loading'
							}
						]}
				actions={false}
			/>
			<div class="staff__tabs">
				<ProfileTabs tabs={TABS} active={tab} onchange={selectTab} />
			</div>

			{#if tab !== 'stories'}
				<div class="staff__stories">
					{#if tabLoading}
						<SkeletonGroup label="Loading {tab}" count={2}>
							{#snippet children(i)}
								<PostCard loading shares={0} views={0} divider={i === 0} />
							{/snippet}
						</SkeletonGroup>
					{:else}
						{#each posts as p, i (p.id)}
							<PostCard
								avatarSrc={p.avatarSrc}
								handle={p.handle}
								handleHref={profileHref(p.handle)}
								time={forums.relativeTime(p.createdAt)}
								body={p.body}
								likes={p.likes}
								comments={p.comments}
								reposts={p.reposts}
								shares={p.shares}
								views={p.views}
								divider={i < posts.length - 1}
							/>
						{:else}
							<EmptyState icon="chat" title={EMPTY_LABELS[tab]} />
						{/each}
					{/if}
				</div>
			{:else if status === 'loading'}
				<div class="staff__stories">
					<SkeletonGroup label="Loading stories" count={4}>
						{#snippet children(i)}<Story variant="row" loading divider={i > 0} />{/snippet}
					</SkeletonGroup>
				</div>
			{:else if status === 'error'}
				<EmptyState
					icon="refresh"
					title="Stories didn’t load"
					note="Nothing was lost. Try again in a moment."
				>
					{#snippet action()}
						<Button onclick={load}>Try again</Button>
					{/snippet}
				</EmptyState>
			{:else}
				<div class="staff__stories">
					{#each articles as story, i (story.id)}
						<Story
							variant={story.image ? 'row' : 'headline'}
							href={story.href}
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
		padding: 0 0 var(--rt-space-8);
	}
	.staff__stories {
		padding: var(--rt-space-5) var(--rt-gutter) 0;
	}
	.staff__layout {
		display: grid;
		grid-template-columns: minmax(0, 37.5rem);
		justify-content: center;
	}
	.staff__rail {
		padding-top: var(--rt-space-4);
	}
	@media (min-width: 768px) {
		.staff__page {
			border-inline: 1px solid var(--rt-line);
		}
	}
	@media (min-width: 1024px) {
		.staff__layout {
			grid-template-columns: minmax(0, 37.5rem) 22rem;
			gap: var(--rt-space-6);
			padding: 0 var(--rt-space-4);
		}
	}
	@media (max-width: 767px) {
		.staff__tabs {
			--rt-bleed: var(--rt-gutter);
			padding: var(--rt-space-2) var(--rt-gutter) 0;
		}
	}
</style>

<script>
	/**
	 * Article discussion — canvas N3b "Article · replies and related". The story as one
	 * Line-edged sheet hanging from the masthead (ArticleReader's thread variant: toolbar, the
	 * topic kicker, Display headline, body, the author bar with its source pill, and the
	 * corrections note, rule 03), then the Discussion tabs. Beside it, the N3b rail: more in this
	 * story's topic, and what the story is sourced from.
	 *
	 * Under the tabs, the story's discussion, live against GET /api/v1/articles/{slug}/replies:
	 * a PostComposer ("Add your take on this story"), the takes as PostCards — Top by engagement,
	 * Latest newest first — and a tertiary "Show more replies" while more remain. Reply opens a
	 * take's own thread inline, as in the forums. Likes, reposts and shares are optimistic and roll
	 * back if the server says no.
	 *
	 * Reading here counts on the same meter as /news/<slug> (one story, one count).
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import * as forum from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import { useClerkContext } from 'svelte-clerk';
	import { getArticle, listArticles, shareStory } from '#lib/articles.js';
	import { topics } from '#lib/topics.js';
	import { useMeter } from '#lib/meter.js';
	import { usePlusOffer } from '#lib/plusOffer.svelte.js';

	let article = $state(null);
	let more = $state([]);
	let loaded = $state(false);
	let error = $state('');
	let shared = $state(false);
	let gate = $state(null);
	let tab = $state('top');

	const ctx = useClerkContext();
	const offer = usePlusOffer(() => !!ctx.auth.userId);
	$effect(() => {
		if (gate) offer.load();
	});

	$effect(() => {
		if (!article || !ctx.isLoaded) return;
		const id = article.id;
		useMeter('article', id, { signedIn: !!ctx.auth.userId }).then((result) => {
			if (article?.id === id) gate = result.allowed ? null : result;
		});
	});

	$effect(() => {
		const slug = page.params.slug;
		loaded = false;
		error = '';
		gate = null;
		getArticle(slug)
			.then((found) => {
				article = found;
				if (found && found.slug !== slug) goto(found.discussionHref, { replaceState: true });
			})
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load this story.'))
			.finally(() => (loaded = true));
		listArticles()
			.then((list) => (more = list))
			.catch(() => (more = []));
	});

	const topic = $derived(topics.find((t) => t.label === article?.topicLabel));
	const sameTopic = $derived(
		more.filter((a) => a.id !== article?.id && a.topicLabel === article?.topicLabel).slice(0, 4)
	);
	// Older stories have no body yet; the dek stands in so the sheet isn't empty.
	const body = $derived(article ? (article.body.length ? article.body : [article.dek]) : []);
	const figures = $derived(
		article
			? [
					article.outlet && { label: 'Original outlet', value: article.outlet },
					article.date && { label: 'Published', value: article.date },
					article.readMinutes && { label: 'Read time', value: `${article.readMinutes} min` }
				].filter(Boolean)
			: []
	);

	// ---- discussion ------------------------------------------------------------------
	const PAGE = 20;
	const signedIn = $derived(!!ctx.auth?.userId);

	let takes = $state([]);
	let hasMore = $state(false);
	let repliesStatus = $state('idle'); // 'idle' | 'loading' | 'ready' | 'error'
	let repliesError = $state('');
	let loadingMore = $state(false);
	let draft = $state('');
	let posting = $state(false);
	let notice = $state('');
	let openThread = $state('');
	let threadReplies = $state({}); // takeId → its replies, loaded when opened
	let threadDraft = $state('');

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	// A request in flight for an older slug or tab is dropped when it lands.
	let loadKey = '';
	async function loadReplies(slug, sort) {
		const key = `${slug}|${sort}`;
		loadKey = key;
		repliesStatus = 'loading';
		openThread = '';
		try {
			const result = await forum.listArticleReplies(slug, { sort, limit: PAGE });
			if (loadKey !== key) return;
			takes = result.replies;
			hasMore = result.hasMore;
			repliesStatus = 'ready';
		} catch (err) {
			if (loadKey !== key) return;
			repliesError = err instanceof Error ? err.message : 'Could not load the discussion.';
			repliesStatus = 'error';
		}
	}

	// Reload on a new story or tab, and once Clerk knows who's looking (so likes show as yours).
	$effect(() => {
		if (!article || gate || !ctx.isLoaded) return;
		void signedIn;
		loadReplies(article.slug, tab);
	});

	async function showMore() {
		const key = loadKey;
		loadingMore = true;
		try {
			const result = await forum.listArticleReplies(article.slug, {
				sort: tab,
				limit: PAGE,
				offset: takes.length
			});
			if (loadKey !== key) return;
			const seen = new Set(takes.map((t) => t.id));
			takes = [...takes, ...result.replies.filter((t) => !seen.has(t.id))];
			hasMore = result.hasMore;
		} catch (err) {
			flash(err.message);
		} finally {
			loadingMore = false;
		}
	}

	async function requireMember() {
		if (!signedIn) {
			goto('/auth');
			return false;
		}
		try {
			await forum.ensureProfile();
			return true;
		} catch (err) {
			flash(err.message);
			return false;
		}
	}

	async function postTake() {
		const body = draft.trim();
		if (!body || posting || !(await requireMember())) return;
		posting = true;
		draft = '';
		try {
			const created = await forum.replyToArticle(article.slug, body);
			// Your own take leads either tab, like the canvas.
			takes = [created, ...takes];
		} catch (err) {
			draft = body;
			flash(err.message);
		} finally {
			posting = false;
		}
	}

	const replacePost = (fresh) => {
		takes = takes.map((t) => (t.id === fresh.id ? fresh : t));
		threadReplies = Object.fromEntries(
			Object.entries(threadReplies).map(([id, list]) => [
				id,
				list.map((r) => (r.id === fresh.id ? fresh : r))
			])
		);
	};

	async function interact(post, optimistic, call) {
		if (!signedIn) return goto('/auth');
		replacePost(optimistic);
		try {
			const fresh = await call();
			if (fresh) replacePost(fresh);
		} catch (err) {
			replacePost(post);
			flash(err.message);
		}
	}

	const toggleLike = (p) => {
		const kind = p.myReaction === 'like' ? '' : 'like';
		interact(p, forum.withReaction(p, kind), () => forum.setReaction(p.id, kind));
	};
	const toggleRepost = (p) =>
		interact(p, forum.withRepost(p, !p.reposted), () => forum.setRepost(p.id, !p.reposted));

	async function sharePost(p) {
		const url = `${window.location.origin}${article.discussionHref}#post-${p.id}`;
		try {
			if (navigator.share) await navigator.share({ title: `${p.handle} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				flash('Link copied.');
			}
		} catch {
			return;
		}
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => forum.share(p.id));
	}

	async function toggleThread(p) {
		if (openThread === p.id) {
			openThread = '';
			return;
		}
		openThread = p.id;
		threadDraft = '';
		try {
			threadReplies = { ...threadReplies, [p.id]: await forum.listReplies(p.id) };
		} catch (err) {
			flash(err.message);
		}
	}

	async function sendReply(p) {
		const body = threadDraft.trim();
		if (!body || !(await requireMember())) return;
		threadDraft = '';
		try {
			const created = await forum.reply(p.id, body);
			threadReplies = { ...threadReplies, [p.id]: [...(threadReplies[p.id] ?? []), created] };
			const parent = takes.find((t) => t.id === p.id);
			if (parent) replacePost({ ...parent, comments: parent.comments + 1 });
		} catch (err) {
			threadDraft = body;
			flash(err.message);
		}
	}

	const cardProps = (p) => ({
		avatarSrc: p.avatarSrc,
		handle: p.handle,
		handleHref: profileHref(p.handle),
		time: forum.relativeTime(p.createdAt),
		edited: p.edited,
		sentiment: p.sentiment,
		sentimentLabel: p.sentimentLabel,
		body: p.body,
		likes: p.likes,
		comments: p.comments,
		reposts: p.reposts,
		shares: p.shares,
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		onlike: () => toggleLike(p),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p)
	});

	async function share() {
		if (await shareStory(article.headline, new URL(article.href, window.location.origin).href)) {
			shared = true;
			setTimeout(() => (shared = false), 2000);
		}
	}
</script>

<svelte:head>
	<title>{article ? `Discussion: ${article.headline} — RealTalk` : 'RealTalk'}</title>
</svelte:head>

<div class="layout" class:layout--gated={gate}>
	<main class="thread">
		{#if error}
			<p class="status status--error">{error}</p>
		{:else if loaded && !article}
			<p class="status">This story isn’t available. It may have been taken down.</p>
		{:else if article}
			<div class="thread__story">
				<ArticleReader
					variant="thread"
					kicker={[article.topicLabel, article.time && `${article.time} ago`]
						.filter(Boolean)
						.join(' · ')}
					headline={article.headline}
					body={gate ? [] : body}
					author={article.author}
					meta={[article.date, article.readMinutes && `${article.readMinutes} min read`]
						.filter(Boolean)
						.join(' · ')}
					sourcesLabel={article.sourcesHref ? '1 source' : ''}
					sourcesHref={article.sourcesHref || '#'}
					note="Every story links to its source and date. Spot something wrong? Flag it and we’ll fix it in public."
					onback={() => goto(article.href)}
					onshare={share}
				/>
				<p class="status" role="status">{shared ? 'Link copied' : ''}</p>
			</div>

			{#if gate}
				<Paywall
					variant="sheet"
					progress={{ used: gate.used, limit: gate.limit, noun: 'stories' }}
					title="Keep reading with RealTalk Plus"
					note="One flat price, no per-door fees. Free keeps working."
					benefits={offer.benefits}
					plans={offer.plans}
					busy={offer.busy}
					terms={offer.terms}
					ctaLabel="See RealTalk Plus"
					links={gate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
					oncta={() => goto('/membership')}
					oncheckout={offer.checkout}
				/>
			{:else}
				<div class="thread__tabs">
					<TopicRail
						variant="tabs"
						label="Discussion"
						topics={[
							{ id: 'top', label: 'Top' },
							{ id: 'latest', label: 'Latest' }
						]}
						active={tab}
						onchange={(id) => (tab = id)}
					/>
				</div>
				<PostComposer
					avatarSrc={ctx.user?.imageUrl ?? ''}
					placeholder="Add your take on this story"
					bind:value={draft}
					onpost={postTake}
				/>

				{#if repliesStatus === 'loading' && !takes.length}
					<div class="thread__empty">
						<Skeleton kind="post" count={3} label="Loading the discussion" />
					</div>
				{:else if repliesStatus === 'error'}
					<div class="thread__empty">
						<p>{repliesError}</p>
						<Button variant="outline" size="compact" onclick={() => loadReplies(article.slug, tab)}
							>Try again</Button
						>
					</div>
				{:else}
					{#each takes as p, i (p.id)}
						{@const open = openThread === p.id}
						<div id="post-{p.id}">
							<PostCard
								{...cardProps(p)}
								threadBottom={open}
								divider={!open && (i < takes.length - 1 || hasMore)}
								onreply={() => toggleThread(p)}
							/>
							{#if open}
								{#each threadReplies[p.id] ?? [] as r (r.id)}
									<PostCard
										{...cardProps(r)}
										threadTop
										threadBottom
										divider={false}
										onreply={() => toggleThread(p)}
									/>
								{/each}
								<PostComposer
									avatarSrc={ctx.user?.imageUrl ?? ''}
									placeholder="Reply to {p.handle}…"
									bind:value={threadDraft}
									onpost={() => sendReply(p)}
								/>
							{/if}
						</div>
					{:else}
						<p class="thread__empty">No takes yet. Be the first to say what this means for you.</p>
					{/each}

					{#if hasMore}
						<div class="thread__more">
							<Button variant="tertiary" size="compact" disabled={loadingMore} onclick={showMore}
								>Show more replies</Button
							>
						</div>
					{/if}
				{/if}
				<p class="status thread__notice" role="status">{notice}</p>
			{/if}
		{/if}
	</main>

	{#if article && !gate}
		<aside class="rail">
			{#if sameTopic.length}
				<RailCard title="More in {article.topicLabel}" href={topic?.href ?? ''}>
					{#each sameTopic as s, i (s.id)}
						<div class="rail__story">
							<Story
								variant="compact"
								href={s.href}
								headline={s.headline}
								author={s.outlet || s.author}
								time={s.time}
								divider={i > 0}
							/>
						</div>
					{/each}
				</RailCard>
			{/if}

			{#if figures.length}
				<RailCard title="About this story" padded>
					<FigureList {figures} />
					<a class="rail__link" href={article.href}
						>Read the full story<Icon name="chevron-right" size={16} /></a
					>
				</RailCard>
			{/if}
		</aside>
	{/if}
</div>

<style>
	/* N3b: the thread beside a 360px rail; the rail drops under it on narrow screens. */
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22.5rem;
		gap: 2rem;
		align-items: start;
		margin: 0 auto;
		padding: 0 2rem 4rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}
	@media (max-width: 1023px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
			padding: 0 1rem 4rem;
		}
	}

	/* Gated: room for the paywall sheet, which rises from the page's foot. */
	.layout--gated {
		position: relative;
		min-height: 40rem;
		overflow: hidden;
	}

	/* The thread: one Line-edged sheet hanging from the masthead. */
	.thread {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.thread__story {
		padding: 0.75rem 2rem 1.75rem;
		border-bottom: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.thread__story {
			padding: 0.5rem 1rem 1.25rem;
		}
	}

	.thread__tabs {
		border-bottom: 1px solid var(--rt-line);
	}

	.thread__empty {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
		margin: 0;
		padding: 2rem;
		color: var(--rt-ink-2);
	}
	.thread__empty p {
		margin: 0;
	}

	.thread__more {
		display: flex;
		justify-content: center;
		padding: 1rem;
	}

	.thread__notice:empty {
		display: none;
	}
	.thread > .thread__notice {
		padding: 0 2rem 1.5rem;
	}

	.status {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.thread > .status {
		padding: 2rem;
	}
	.status--error {
		color: var(--rt-error);
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding-top: 1.5rem;
	}

	.rail__story {
		padding: 0 1.25rem;
	}

	.rail__link {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	.rail__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

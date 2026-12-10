<script>
	import { page } from '$app/state';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import ArticleDiscussion from '../ArticleDiscussion.svelte';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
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
				if (found && found.slug !== slug) goto(found.discussionHref, { replace: true });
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
	const body = $derived(article && !article.body.length ? [article.dek] : []);
	const figures = $derived(
		article
			? [
					article.outlet && { label: 'Original outlet', value: article.outlet },
					article.date && { label: 'Published', value: article.date },
					article.readMinutes && { label: 'Read time', value: `${article.readMinutes} min` }
				].filter(Boolean)
			: []
	);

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
					sections={gate ? [] : (article.body ?? [])}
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
					links={gate.signedIn
						? []
						: [{ label: 'Sign in', href: signInHref(`${page.url.pathname}${page.url.search}`) }]}
					oncta={() => openPlans()}
					oncheckout={offer.checkout}
				/>
			{:else}
				<ArticleDiscussion {article} />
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
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22.5rem;
		gap: var(--rt-space-6);
		align-items: start;
		margin: 0 auto;
		padding: 0 var(--rt-space-6) var(--rt-space-8);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}
	@media (max-width: 1023px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
			padding: 0 var(--rt-space-4) var(--rt-space-8);
		}
	}

	.layout--gated {
		position: relative;
		min-height: 40rem;
		overflow: hidden;
	}

	.thread {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.thread__story {
		overflow-wrap: anywhere;
		padding: var(--rt-space-4) var(--rt-space-6) var(--rt-space-6);
		border-bottom: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.thread__story {
			padding: var(--rt-space-2) var(--rt-space-4) var(--rt-space-5);
		}
	}

	.status {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.thread > .status {
		padding: var(--rt-space-6);
	}
	.status--error {
		color: var(--rt-error);
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding-top: var(--rt-space-5);
	}

	.rail__story {
		padding: 0 var(--rt-space-5);
	}

	.rail__link {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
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

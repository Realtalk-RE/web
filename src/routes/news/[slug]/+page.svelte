<script>
	/**
	 * Article — canvas N3 "Article". Under the masthead, the N3 topic row (every news topic,
	 * this story's underlined). Then ArticleReader's page layout: the topic and the market change
	 * in the gutter, the Display headline, the dek, the author bar (the realtalk mark, "RealTalk
	 * Staff", "date · N min read · via outlet"), then the body with its section heads. Stories
	 * rewritten before bodies existed end at the dek. Either way the story closes with a link to
	 * the original (rule 03: sources stay visible) and to its N3b discussion view. "More
	 * stories" follows in the Story units the home page uses (rule 04).
	 *
	 * The URL is /news/<headline words>-<id>; only the id matters, so an old /news/<id> link,
	 * or one made before a headline edit, is redirected to the current slug.
	 *
	 * Each story counts toward the free meter (5 a month, ENG-699; re-reading one doesn't count
	 * again). Past it, the headline stays, the story and its link are held back, and the
	 * Paywall sheet rises over the page (canvas N3), with Sign in when signed out.
	 *
	 * Partway down, a house AdCard asks "Have a deal?" and opens DealCheck (ENG-707): the reader
	 * describes a deal, rules read the numbers, and plain math ranks every way it could work by
	 * return on cash. Each check counts as a calculator run on the same meter.
	 *
	 * Editors (the server's ARTICLE_EDITOR_EMAILS / ARTICLE_REVIEWERS) see "Edit story" above
	 * the headline. It swaps the reader for ArticleEditor; saving updates the story in place
	 * (and its slug, when the headline changed). Leaving with unsaved changes asks first.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto, beforeNavigate } from '$app/navigation';
	import ArticleEditor from './ArticleEditor.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import DealCheck from '#lib/components/Calculator/DealCheck.svelte';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import {
		getArticle,
		listArticles,
		shareStory,
		isEditor,
		saveArticle,
		uploadArticleImage,
		idFromSlug
	} from '#lib/articles.js';
	import { topics } from '#lib/topics.js';
	import { useMeter, limits } from '#lib/meter.js';
	import { startPlusCheckout } from '#lib/checkout.js';
	import ReadsProgress from '#lib/components/ReadsProgress/ReadsProgress.svelte';
	import { readIntent, pitchFor } from '#lib/intent.js';
	import {
		loadMembershipPrices,
		planChart,
		plusBenefits
	} from '#lib/membershipPrices.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	let article = $state(null);
	let more = $state([]);
	let loaded = $state(false);
	let error = $state('');
	let shared = $state(false);
	let gate = $state(null);
	let dealOpen = $state(false);
	let dealGate = $state(null);
	const intent = $derived(gate || dealGate ? readIntent() : null);
	let prices = $state(null);

	$effect(() => {
		if ((gate || dealGate) && !prices)
			loadMembershipPrices().then(
				(p) => (prices = p),
				() => {}
			);
	});

	const ctx = useClerkContext();

	const CANCEL_TERMS = 'Cancel in one click. We remind you 3 days before you’re charged.';
	let checkoutBusy = $state('');
	let checkoutError = $state('');
	let meterStatus = $state(null);

	const nudge = $derived(
		meterStatus && !meterStatus.member && !gate && meterStatus.limit - meterStatus.used <= 2
			? meterStatus
			: null
	);

	function teaserOf(sections) {
		const parts = (sections ?? [])
			.flatMap((section) => section.parts ?? [])
			.filter((part) => part.text)
			.slice(0, 2);
		return parts.length ? [{ layout: 'stack', parts }] : [];
	}

	async function checkout(interval) {
		checkoutBusy = interval;
		checkoutError = '';
		try {
			await startPlusCheckout({ signedIn: !!ctx.auth.userId, prices, interval });
		} catch (err) {
			checkoutError = err instanceof Error ? err.message : 'Could not start checkout.';
		} finally {
			checkoutBusy = '';
		}
	}

	// Editing: only for editors, and only once the server says so.
	let editor = $state(false);
	let editing = $state(false);
	let dirty = $state(false);
	let savedNote = $state(false);
	$effect(() => {
		if (!ctx.isLoaded || !ctx.auth.userId) {
			editor = false;
			return;
		}
		getToken()
			.then(isEditor)
			.then((yes) => (editor = yes));
	});

	async function saveEdit(edit) {
		const saved = await saveArticle(await getToken(), article.id, edit);
		dirty = false;
		editing = false;
		article = saved;
		savedNote = true;
		setTimeout(() => (savedNote = false), 3000);
		if (saved.slug !== page.params.slug) {
			goto(`/news/${saved.slug}`, { replaceState: true, noScroll: true, keepFocus: true });
		}
	}

	const uploadImage = async (file) => uploadArticleImage(file, await getToken());

	function cancelEdit() {
		if (dirty && !confirm('Discard your changes to this story?')) return;
		dirty = false;
		editing = false;
	}

	beforeNavigate((navigation) => {
		if (!editing || !dirty) return;
		if (navigation.type === 'leave') {
			navigation.cancel(); // the browser shows its own "Leave site?" prompt
			return;
		}
		if (!confirm('Leave without saving your changes to this story?')) navigation.cancel();
	});

	// Count the view once the story is known and Clerk knows who's reading.
	$effect(() => {
		if (!article || !ctx.isLoaded) return;
		const id = article.id;
		const signedIn = !!ctx.auth.userId;
		useMeter('article', id, { signedIn }).then((result) => {
			if (article?.id !== id) return;
			meterStatus = result;
			gate = result.allowed ? null : result;
		});
	});

	$effect(() => {
		const slug = page.params.slug;
		// A save that changed the headline only renamed the URL: the story is already here.
		if (untrack(() => loaded && article && idFromSlug(slug) === article.id)) return;
		editing = false;
		loaded = false;
		error = '';
		gate = null;
		getArticle(slug)
			.then((found) => {
				article = found;
				if (found && found.slug !== slug) {
					goto(`/news/${found.slug}`, { replaceState: true });
				}
			})
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load this story.'))
			.finally(() => (loaded = true));
		listArticles()
			.then((list) => (more = list))
			.catch(() => (more = []));
	});

	async function meterDealCheck() {
		const result = await useMeter('calculator', crypto.randomUUID(), {
			signedIn: !!ctx.auth.userId
		});
		dealGate = result.allowed ? null : result;
		return true;
	}

	const others = $derived(more.filter((a) => a.id !== article?.id).slice(0, 5));

	const activeTopic = $derived(topics.find((t) => t.label === article?.topicLabel)?.id ?? '');

	const meta = $derived(
		article
			? [
					article.date,
					article.body.length && article.readMinutes ? `${article.readMinutes} min read` : '',
					article.outlet && `via ${article.outlet}`
				]
					.filter(Boolean)
					.join(' · ')
			: ''
	);

	async function share() {
		if (await shareStory(article.headline)) {
			shared = true;
			setTimeout(() => (shared = false), 2000);
		}
	}

	// Phones read the story in ArticleReader's phone variant (canvas N10): the sticky bar with
	// Back, Listen, Download and Save. Each one does something real, with no server needed:
	// Listen reads the story aloud with the browser's own voice, Download saves it as text,
	// and Save keeps a bookmark in this browser.
	const viewport = viewportVariant();
	const phone = $derived(viewport.variant === 'mobile');

	const storyText = () =>
		[
			article.headline,
			article.dek,
			...article.body.flatMap((section) => section.parts.map((part) => part.heading ?? part.text))
		]
			.filter(Boolean)
			.join('\n\n');

	let playing = $state(false);
	function listen() {
		const voice = window.speechSynthesis;
		if (!voice) return;
		if (playing) {
			voice.cancel();
			playing = false;
			return;
		}
		const utterance = new SpeechSynthesisUtterance(storyText());
		utterance.onend = utterance.onerror = () => (playing = false);
		voice.speak(utterance);
		playing = true;
	}
	$effect(() => {
		void article?.id;
		return () => window.speechSynthesis?.cancel();
	});

	function download() {
		const source = article.sourcesHref ? `\n\nSource: ${article.sourcesHref}` : '';
		const file = new Blob([`${storyText()}${source}\n`], { type: 'text/plain' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(file);
		link.download = `${article.slug}.txt`;
		link.click();
		URL.revokeObjectURL(link.href);
	}

	const SAVED = 'realtalk:saved-stories';
	const readSaved = () => {
		try {
			return JSON.parse(localStorage.getItem(SAVED) ?? '[]');
		} catch {
			return [];
		}
	};
	let saved = $state(false);
	$effect(() => {
		if (article) saved = readSaved().includes(article.id);
	});
	function toggleSave() {
		const ids = readSaved().filter((id) => id !== article.id);
		if (!saved) ids.unshift(article.id);
		try {
			localStorage.setItem(SAVED, JSON.stringify(ids.slice(0, 200)));
		} catch {
			// Storage blocked (private window): the bookmark lasts until the page closes.
		}
		saved = !saved;
	}

	function back() {
		if (history.length > 1) history.back();
		else goto('/');
	}
</script>

<svelte:head>
	<title>{article ? `${article.headline} — RealTalk` : 'RealTalk'}</title>
	{#if article?.dek}<meta name="description" content={article.dek} />{/if}
</svelte:head>

<div class="topics">
	<div class="topics__inner">
		<TopicRail variant="nav" label="News:" {topics} active={activeTopic} />
	</div>
</div>

<main class="story" class:story--gated={gate}>
	{#if !phone}<a class="story__back" href="/"><Icon name="arrow-left" size={18} />News</a>{/if}

	{#if error}
		<p class="story__status story__status--error">{error}</p>
	{:else if loaded && !article}
		<p class="story__status">This story isn’t available. It may have been taken down.</p>
	{:else if article && editing}
		<ArticleEditor
			{article}
			onsave={saveEdit}
			oncancel={cancelEdit}
			ondirty={(d) => (dirty = d)}
			{uploadImage}
		/>
	{:else if article}
		{#if editor}
			<div class="story__edit">
				<Button variant="outline" size="compact" onclick={() => (editing = true)}>Edit story</Button
				>
				<p class="story__status" role="status">
					{savedNote ? 'Saved. Readers see the new version now.' : ''}
				</p>
			</div>
		{/if}
		{#if nudge}
			<div class="story__nudge">
				<ReadsProgress used={nudge.used} limit={nudge.limit} noun="stories" />
			</div>
		{/if}
		{#if phone}
			<ArticleReader
				variant="phone"
				headline={article.headline}
				dek={article.dek}
				author={article.author}
				{meta}
				body={gate ? teaserOf(article.body) : article.body}
				sourcesLabel={article.sourcesHref && !gate
					? `Original story${article.outlet ? ` · ${article.outlet}` : ''}`
					: ''}
				sourcesHref={article.sourcesHref}
				{saved}
				{playing}
				onback={back}
				onshare={share}
				onlisten={gate ? undefined : listen}
				ondownload={gate ? undefined : download}
				onsave={toggleSave}
			/>
		{:else}
			<ArticleReader
				section={article.topicLabel}
				sentiment={article.sentiment}
				sentimentLabel={article.sentimentLabel}
				headline={article.headline}
				dek={article.dek}
				author={article.author}
				{meta}
				body={gate ? teaserOf(article.body) : article.body}
				onshare={share}
			/>
		{/if}
		{#if gate}
			<Paywall
				variant="sheet"
				progress={{ used: gate.used, limit: gate.limit, noun: 'stories' }}
				title={pitchFor(intent, 'Keep reading with RealTalk Plus')}
				note="One flat price, no per-door fees. Free keeps working."
				benefits={plusBenefits(limits)}
				plans={planChart(prices)}
				busy={checkoutBusy}
				terms={checkoutError || CANCEL_TERMS}
				ctaLabel="See RealTalk Plus"
				links={gate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
				oncta={() => goto('/membership')}
				oncheckout={checkout}
			/>
		{/if}
		<div class="story__after" class:story__after--held={gate}>
			{#if article.sourcesHref}
				<a
					class="story__sources"
					href={article.sourcesHref}
					target="_blank"
					rel="noopener noreferrer"
				>
					Read the original{article.outlet ? ` at ${article.outlet}` : ''}<Icon
						name="chevron-right"
						size={18}
					/>
				</a>
			{/if}
			<a class="story__sources" href={article.discussionHref}
				>Discussion<Icon name="chevron-right" size={18} /></a
			>
			<p class="story__status" role="status">{shared ? 'Link copied' : ''}</p>
		</div>
		{#if !gate}
			<aside class="story__deal" aria-label="Check a deal">
				{#if dealGate}
					<Paywall
						progress={{ used: dealGate.used, limit: dealGate.limit, noun: 'deal checks' }}
						title={pitchFor(intent, 'Check every deal with RealTalk Plus')}
						note="Free keeps working. Plus checks every deal."
						benefits={plusBenefits(limits)}
						plans={planChart(prices)}
						busy={checkoutBusy}
						terms={checkoutError || CANCEL_TERMS}
						ctaLabel="See RealTalk Plus"
						links={dealGate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
						oncta={() => goto('/membership')}
						oncheckout={checkout}
					/>
				{:else}
					<AdCard
						tiles={[
							{ icon: 'calculator', tone: 'ink' },
							{ icon: 'house-split', tone: 'up' }
						]}
						title="Have a deal? See which way it works."
						body="Describe it in your own words. We’ll check it as a rental, by the room, a BRRRR and a flip."
						actionLabel="Check my deal"
						onaction={() => (dealOpen = true)}
					/>
				{/if}
			</aside>
			<DealCheck
				bind:open={dealOpen}
				context={`Reading: ${article.headline}`}
				onrun={meterDealCheck}
				locked={!!dealGate}
			>
				{#snippet upsell()}
					<Paywall
						progress={{ used: dealGate.used, limit: dealGate.limit, noun: 'deal checks' }}
						title={pitchFor(intent, 'See every way this deal could work')}
						note="Your best way is above. Plus shows the other ways and checks every deal after this one."
						benefits={plusBenefits(limits)}
						plans={planChart(prices)}
						busy={checkoutBusy}
						terms={checkoutError || CANCEL_TERMS}
						ctaLabel="See RealTalk Plus"
						links={dealGate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
						oncta={() => goto('/membership')}
						oncheckout={checkout}
					/>
				{/snippet}
			</DealCheck>
		{/if}
	{:else}
		<div class="story__loading">
			<Skeleton kind="card" height="18rem" label="Loading the story" /><Skeleton
				kind="text"
				count={2}
				label="Loading the story"
			/>
		</div>
	{/if}

	{#if others.length}
		<section class="story__more" aria-label="More stories">
			<h2 class="story__more-title">More stories</h2>
			{#each others as s (s.id)}
				<Story
					variant="headline"
					href={s.href}
					kicker={s.topicLabel}
					kickerTone="blue"
					headline={s.headline}
					author={s.outlet || s.author}
					time={s.time}
				/>
			{/each}
		</section>
	{/if}
</main>

<style>
	/* N3's topic row: a Paper band edged in Line under the masthead. */
	.topics {
		background: var(--rt-paper);
		border-bottom: 1px solid var(--rt-line);
	}
	.topics__inner {
		margin: 0 auto;
		padding: 0 1.25rem;
		overflow-x: auto;
	}

	/* The N3 reading width: 240px gutter + 32px + 820px column. */
	.story {
		max-width: 68.25rem;
		margin: 0 auto;
		padding: 2rem 1.25rem 4rem;
		display: flex;
		flex-direction: column;
		gap: 2rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	/* Gated: room for the paywall sheet, which rises from the page's foot (N3). */
	.story--gated {
		position: relative;
		min-height: 58rem;
		overflow: hidden;
	}
	.story__after.story__after--held,
	.story--gated .story__more {
		display: none;
	}

	.story__nudge {
		margin: 0 0 0.75rem 17rem;
	}
	@media (max-width: 767px) {
		.story__nudge {
			margin-left: 0;
		}
	}

	.story__back {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.75rem;
		color: var(--rt-ink-2);
		font-weight: 600;
		text-decoration: none;
	}

	.story__status {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.story__status--error {
		color: var(--rt-error);
	}

	/* Editors' bar: above the headline, in the reading column. */
	.story__edit {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-left: 17rem;
	}
	@media (max-width: 767px) {
		.story__edit {
			margin-left: 0;
		}
	}

	/* Lines up under ArticleReader's column, past the 240px gutter. */
	.story__after {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-left: 17rem;
	}
	@media (max-width: 767px) {
		.story__after {
			margin-left: 0;
		}
	}

	.story__sources {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		min-height: 2.75rem;
		color: var(--rt-blue-text);
		font-weight: 600;
		text-decoration: none;
	}

	.story__back:focus-visible,
	.story__sources:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	/* The deal prompt sits in the reading column, between the story and More stories. */
	.story__deal {
		max-width: 26rem;
		margin-left: 17rem;
	}
	@media (max-width: 767px) {
		.story__deal {
			max-width: none;
			margin-left: 0;
		}
	}

	.story__more {
		display: flex;
		flex-direction: column;
		max-width: 51.25rem;
		margin-left: 17rem;
	}
	@media (max-width: 767px) {
		.story__more {
			margin-left: 0;
		}
	}

	.story__more-title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.story__loading {
		display: grid;
		gap: 1.5rem;
		max-width: 47.5rem;
		margin: 1.5rem auto 0;
	}
</style>

<script>
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { signInHref } from '#lib/auth';
	import Seo from '#lib/Seo.svelte';
	import { BETA } from '#lib/beta.js';
	import { articleData } from '#lib/seo/structuredData.js';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { createConfirm } from '#lib/components/ConfirmDialog/confirm.svelte.js';
	import { untrack } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { goto, beforeNavigate } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import AdminBar from '#lib/components/AdminBar/AdminBar.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import { cleanBody, cloneSections, problem } from '#lib/components/ArticleReader/articleEdit.js';
	import Button from '#lib/components/Button/Button.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import ArticleDiscussion from './ArticleDiscussion.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
	import { placeOfContent } from '#lib/places/resolve.js';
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
		deleteArticle,
		sourceHost,
		uploadArticleImage,
		idFromSlug
	} from '#lib/articles.js';
	import { topics } from '#lib/topics.js';
	import { sponsorFor } from '#lib/sponsors.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { carryOverOldSave, isSaved, loadSaved, toggleSaved } from '#lib/home/saved.svelte.js';
	import { authorHref } from '#lib/staff.js';
	import { useMeter, limits } from '#lib/meter.js';
	import { startPlusCheckout } from '#lib/checkout.js';
	import { CANCEL_TERMS } from '#lib/plusOffer.svelte.js';
	import ReadsProgress from '#lib/components/ReadsProgress/ReadsProgress.svelte';
	import { readIntent, pitchFor } from '#lib/intent.js';
	import { userPlace } from '#lib/place.svelte.js';
	import { loadMembershipPrices, planChart, plusBenefits } from '#lib/membershipPrices.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	let { data } = $props();

	let article = $state(untrack(() => data.article));
	let more = $state([]);
	let loaded = $state(untrack(() => !!data.article));
	let error = $state('');
	let shared = $state(false);
	let gate = $state(null);
	let dealOpen = $state(false);
	let dealGate = $state(null);
	const intent = $derived(gate || dealGate ? readIntent() : null);
	const locateLabel = $derived(
		intent || userPlace.place || userPlace.status === 'denied'
			? ''
			: userPlace.status === 'asking'
				? 'Finding your town…'
				: 'Use my location for local picks'
	);
	let prices = $state(null);

	$effect(() => {
		if ((gate || dealGate) && !prices)
			loadMembershipPrices().then(
				(p) => (prices = p),
				() => {}
			);
	});

	const ctx = useClerkContext();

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

	let editor = $state(false);
	let editing = $state(false);
	let draft = $state(null);
	let uploading = $state(false);
	let saving = $state(false);
	let editError = $state('');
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

	const snapshotOf = (content) =>
		JSON.stringify({
			topic: content.topic,
			headline: content.headline,
			dek: content.dek,
			body: content.sections
		});
	const startSnapshot = $derived(
		article
			? snapshotOf({
					topic: article.topicLabel,
					headline: article.headline,
					dek: article.dek,
					sections: cleanBody(cloneSections(article.body))
				})
			: ''
	);
	const dirty = $derived(
		draft ? snapshotOf({ ...draft, sections: cleanBody(draft.sections) }) !== startSnapshot : false
	);

	function openDraft() {
		draft = {
			topic: article.topicLabel,
			headline: article.headline,
			dek: article.dek,
			sections: cloneSections(article.body)
		};
		editError = '';
		editing = true;
	}

	function closeDraft() {
		editing = false;
		draft = null;
		editError = '';
	}

	async function setEditMode(on) {
		if (on) return openDraft();
		if (
			dirty &&
			!(await confirmer.ask({
				title: 'Discard your changes?',
				message: 'Your edits to this story won’t be saved.',
				confirmLabel: 'Discard'
			}))
		) {
			editing = true;
			return;
		}
		closeDraft();
	}

	async function saveDraft() {
		editError = problem(draft.sections, uploading);
		if (editError) return;
		saving = true;
		try {
			const saved = await saveArticle(await getToken(), article.id, {
				topic: draft.topic,
				headline: draft.headline,
				dek: draft.dek,
				body: cleanBody(draft.sections)
			});
			article = saved;
			closeDraft();
			savedNote = true;
			setTimeout(() => (savedNote = false), 3000);
			if (saved.slug !== page.params.slug) {
				goto(`/news/${saved.slug}`, { replace: true, reset: false });
			}
		} catch (err) {
			editError = err instanceof Error ? err.message : 'Could not save this story.';
		} finally {
			saving = false;
		}
	}

	async function deleteStory() {
		const confirmed = await confirmer.ask({
			title: 'Delete this story?',
			message:
				'It comes off the site right away. It stays in the review queue as Rejected, so it can be put back.',
			confirmLabel: 'Delete story'
		});
		if (!confirmed) return;
		try {
			await deleteArticle(await getToken(), article.id);
			closeDraft();
			goto('/');
		} catch (err) {
			editError = err instanceof Error ? err.message : 'Could not delete this story.';
		}
	}

	const uploadImage = async (file) => uploadArticleImage(file, await getToken());

	beforeNavigate((navigation) => {
		if (!draft || !dirty) return;
		navigation.cancel();
		if (navigation.type === 'leave' || !navigation.to) return;
		const destination = navigation.to.url;
		confirmer
			.ask({
				title: 'Leave without saving?',
				message: 'Your changes to this story will be lost.',
				confirmLabel: 'Leave'
			})
			.then((leave) => {
				if (!leave) return;
				closeDraft();
				goto(destination);
			});
	});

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
		if (untrack(() => loaded && article && idFromSlug(slug) === article.id)) return;
		closeDraft();
		loaded = false;
		error = '';
		gate = null;
		getArticle(slug)
			.then((found) => {
				article = found;
				if (found && found.slug !== slug) {
					goto(`/news/${found.slug}`, { replace: true });
				}
			})
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load this story.'))
			.finally(() => (loaded = true));
	});

	$effect(() => {
		void page.params.slug;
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

	const RAIL_STORIES = 4;
	const others = $derived(more.filter((a) => a.id !== article?.id));
	const topic = $derived(topics.find((t) => t.label === article?.topicLabel));
	const sponsor = $derived(
		meterStatus && !meterStatus.member && !gate && !editing ? sponsorFor(topic?.id) : null
	);
	const related = $derived(
		article
			? relatedLinks({
					kind: 'article',
					markets: placeOfContent(article),
					topicLabel: article.topicLabel
				})
			: []
	);
	const sameTopic = $derived(
		others.filter((a) => a.topicLabel === article?.topicLabel).slice(0, RAIL_STORIES)
	);
	const railStories = $derived(sameTopic.length ? sameTopic : others.slice(0, RAIL_STORIES));
	const figures = $derived(
		article
			? [
					article.outlet && { label: 'Original outlet', value: article.outlet },
					article.date && { label: 'Published', value: article.date },
					article.readMinutes && { label: 'Read time', value: `${article.readMinutes} min` }
				].filter(Boolean)
			: []
	);
	const readerSections = $derived(!article ? [] : gate ? teaserOf(article.body) : article.body);
	const readerBody = $derived(
		article && !readerSections.length ? [article.dek].filter(Boolean) : []
	);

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

	const viewport = viewportVariant();
	const phone = $derived(browser ? viewport.variant === 'mobile' : data.phone);

	const storyText = () =>
		[
			article.headline,
			article.dek,
			...article.body.flatMap((section) => section.parts.map((part) => part.heading ?? part.text))
		]
			.filter(Boolean)
			.join('\n\n');

	function download() {
		const source = article.sourcesHref ? `\n\nSource: ${article.sourcesHref}` : '';
		const file = new Blob([`${storyText()}${source}\n`], { type: 'text/plain' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(file);
		link.download = `${article.slug}.txt`;
		link.click();
		URL.revokeObjectURL(link.href);
	}

	const savedItem = () => ({
		id: article.id,
		kind: 'story',
		kicker: article.topicLabel,
		title: article.headline,
		href: article.href,
		image: article.image
	});
	const saved = $derived(article ? isSaved(article.id) : false);
	$effect(() => {
		if (!article) return;
		untrack(() => {
			loadSaved();
			carryOverOldSave(savedItem());
		});
	});
	function toggleSave() {
		const added = toggleSaved(savedItem());
		if (added)
			notify('Story saved', {
				icon: 'bookmark',
				href: '/saved',
				actionLabel: 'See saved',
				record: false
			});
		else notify('Removed from Saved', { icon: 'bookmark', record: false });
	}

	function back() {
		if (history.length > 1) history.back();
		else goto('/');
	}

	const confirmer = createConfirm();
</script>

<Seo
	title={article?.headline ?? ''}
	description={article?.dek ?? ''}
	path={article?.href}
	noindex={loaded && !article && !error}
	jsonLd={article ? articleData(article, { free: BETA }) : null}
/>

{#snippet sponsorCard()}
	{#if sponsor}
		<aside aria-label="Sponsored">
			<AdCard
				tiles={sponsor.tiles}
				image={sponsor.image}
				imageAlt={sponsor.imageAlt}
				sponsor={sponsor.sponsor}
				title={sponsor.title}
				body={sponsor.body}
				actionLabel={sponsor.actionLabel}
				onaction={() => window.open(sponsor.href, '_blank', 'noopener,noreferrer')}
			/>
		</aside>
	{/if}
{/snippet}

{#snippet dealPrompt()}
	<aside class="story__deal" aria-label="Check a deal">
		{#if dealGate}
			<Paywall
				progress={{
					used: dealGate.used,
					limit: dealGate.limit,
					noun: 'deal checks',
					one: 'deal check'
				}}
				title={pitchFor(intent, 'Check every deal with RealTalk Plus', userPlace.place)}
				{locateLabel}
				onlocate={() => userPlace.request()}
				note="Free keeps working. Plus checks every deal."
				benefits={plusBenefits(limits)}
				plans={planChart(prices)}
				busy={checkoutBusy}
				terms={checkoutError || CANCEL_TERMS}
				ctaLabel="See RealTalk Plus"
				links={dealGate.signedIn
					? []
					: [{ label: 'Sign in', href: signInHref(`${page.url.pathname}${page.url.search}`) }]}
				oncta={() => openPlans()}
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
{/snippet}

<div class="read" class:read--gated={gate}>
	<main class="story">
		{#if error}
			<p class="story__status story__status--error">{error}</p>
		{:else if loaded && !article}
			<p class="story__status">This story isn’t available. It may have been taken down.</p>
		{:else if article}
			{#if editor}
				<AdminBar bind:checked={editing} onchange={setEditMode}>
					{#if savedNote}<span role="status">Saved. Readers see the new version now.</span>{/if}
				</AdminBar>
			{/if}
			<div class="story__sheet">
				{#if nudge}
					<ReadsProgress used={nudge.used} limit={nudge.limit} noun="stories" />
				{/if}
				{#if editing && draft}
					<div class="story__editbar" role="group" aria-label="Edit controls">
						<div class="story__topic">
							<Select label="Topic" options={topics.map((t) => t.label)} bind:value={draft.topic} />
						</div>
						<Button
							variant="primary"
							size="compact"
							disabled={saving || !dirty}
							onclick={saveDraft}
						>
							{saving ? 'Saving…' : 'Save changes'}
						</Button>
						<Button
							variant="outline"
							size="compact"
							disabled={saving}
							onclick={() => setEditMode(false)}
						>
							Discard
						</Button>
						<Button
							variant="ghost"
							size="compact"
							shape="circle"
							aria-label="Delete story"
							title="Delete story"
							disabled={saving}
							onclick={deleteStory}
						>
							<Icon name="trash" size={20} />
						</Button>
						{#if editError}<p class="story__status story__status--error" role="alert">
								{editError}
							</p>{/if}
					</div>
					<ArticleReader
						variant={phone ? 'phone' : 'thread'}
						editing
						bind:headline={draft.headline}
						bind:dek={draft.dek}
						bind:sections={draft.sections}
						bind:uploading
						onupload={uploadImage}
						author={article.author}
						authorHref={authorHref(article.author)}
						{meta}
						sourcesLabel={sourceHost(article.sourcesHref)}
						sourcesHref={article.sourcesHref || '#'}
						onback={back}
						onsave={toggleSave}
						onshare={share}
					/>
				{:else if phone}
					<ArticleReader
						variant="phone"
						headline={article.headline}
						dek={article.dek}
						author={article.author}
						authorHref={authorHref(article.author)}
						{meta}
						body={readerBody}
						sections={readerSections}
						sourcesLabel={gate ? '' : sourceHost(article.sourcesHref)}
						sourcesHref={article.sourcesHref}
						{saved}
						onback={back}
						onshare={share}
						ondownload={gate ? undefined : download}
						onsave={toggleSave}
					/>
				{:else}
					<ArticleReader
						variant="thread"
						headline={article.headline}
						body={readerBody}
						sections={readerSections}
						author={article.author}
						authorHref={authorHref(article.author)}
						{meta}
						sourcesLabel={gate ? '' : sourceHost(article.sourcesHref)}
						sourcesHref={article.sourcesHref || '#'}
						note="Every story links to its source and date. Spot something wrong? Flag it and we’ll fix it in public."
						onback={back}
						onsave={toggleSave}
						onshare={share}
					/>
				{/if}
				<p class="story__status" role="status">{shared ? 'Link copied' : ''}</p>
			</div>

			{#if gate}
				<Paywall
					variant="sheet"
					progress={{ used: gate.used, limit: gate.limit, noun: 'stories' }}
					title={pitchFor(intent, 'Keep reading with RealTalk Plus', userPlace.place)}
					{locateLabel}
					onlocate={() => userPlace.request()}
					note="One flat price, no per-door fees. Free keeps working."
					benefits={plusBenefits(limits)}
					plans={planChart(prices)}
					busy={checkoutBusy}
					terms={checkoutError || CANCEL_TERMS}
					ctaLabel="See RealTalk Plus"
					links={gate.signedIn
						? []
						: [{ label: 'Sign in', href: signInHref(`${page.url.pathname}${page.url.search}`) }]}
					oncta={() => openPlans()}
					oncheckout={checkout}
				/>
			{:else}
				{#if phone}{@render dealPrompt()}{/if}
				<div class="story__related"><RelatedLinks links={related} /></div>
				<ArticleDiscussion {article} />
			{/if}
		{:else}
			<div class="story__sheet">
				<SkeletonGroup label="Loading the story">
					<ArticleReader variant={phone ? 'phone' : 'thread'} loading />
				</SkeletonGroup>
			</div>
		{/if}
	</main>

	{#if article && !gate && !editing}
		<aside class="rail">
			{#if !phone}{@render dealPrompt()}{/if}
			{#if !phone}{@render sponsorCard()}{/if}
			{#if railStories.length}
				<RailCard
					title={sameTopic.length ? `More in ${article.topicLabel}` : 'More stories'}
					href={sameTopic.length ? (topic?.href ?? '') : '/'}
				>
					{#each railStories as s, i (s.id)}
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
					{#if article.sourcesHref}
						<a
							class="rail__link"
							href={article.sourcesHref}
							target="_blank"
							rel="noopener noreferrer"
							>{sourceHost(article.sourcesHref)}<Icon name="chevron-right" size={16} /></a
						>
					{/if}
				</RailCard>
			{/if}
		</aside>
	{/if}
</div>

{#if article && !gate}
	<DealCheck
		bind:open={dealOpen}
		context={`Reading: ${article.headline}`}
		onrun={meterDealCheck}
		locked={!!dealGate}
	>
		{#snippet upsell()}
			<Paywall
				progress={{
					used: dealGate.used,
					limit: dealGate.limit,
					noun: 'deal checks',
					one: 'deal check'
				}}
				title={pitchFor(intent, 'See every way this deal could work', userPlace.place)}
				{locateLabel}
				onlocate={() => userPlace.request()}
				note="Your best way is above. Plus shows the other ways and checks every deal after this one."
				benefits={plusBenefits(limits)}
				plans={planChart(prices)}
				busy={checkoutBusy}
				terms={checkoutError || CANCEL_TERMS}
				ctaLabel="See RealTalk Plus"
				links={dealGate.signedIn
					? []
					: [{ label: 'Sign in', href: signInHref(`${page.url.pathname}${page.url.search}`) }]}
				oncta={() => openPlans()}
				oncheckout={checkout}
			/>
		{/snippet}
	</DealCheck>
{/if}

<ConfirmDialog
	bind:open={confirmer.open}
	{...confirmer.options}
	onconfirm={confirmer.confirm}
	oncancel={confirmer.cancel}
/>

<style>
	.read {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22.5rem;
		gap: var(--rt-space-6);
		align-items: start;
		padding: 0 var(--rt-gutter) var(--rt-space-8);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}
	@media (max-width: 1023px) {
		.read {
			grid-template-columns: minmax(0, 1fr);
			padding: 0 var(--rt-space-4) var(--rt-space-8);
		}
	}

	.read--gated {
		position: relative;
		min-height: 58rem;
		overflow: hidden;
	}

	.story {
		min-width: 0;
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.story__related {
		padding: var(--rt-space-4) var(--rt-gutter);
	}

	.story__sheet {
		--rt-container-inset: var(--rt-gutter);
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) var(--rt-container-inset) var(--rt-space-6);
		border-bottom: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.read {
			padding-inline: 0;
		}
		.story {
			border-inline: 0;
			border-radius: 0;
		}
		.story__sheet {
			--rt-container-inset: 0rem;
			padding: 0 0 var(--rt-space-5);
		}
		.story__sheet > .story__status,
		.story__sheet > :global(.rt-reads) {
			padding-inline: 1rem;
		}
		.story__editbar {
			padding-inline: 1rem;
		}
		.story__related {
			padding-inline: 1rem;
		}
	}

	.story__editbar {
		position: sticky;
		top: 0;
		z-index: calc(var(--rt-z-raised) + 3);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
		margin-inline: calc(-1 * var(--rt-container-inset));
		padding: var(--rt-space-4) var(--rt-container-inset);
		background: var(--rt-paper);
		border-bottom: 1px solid var(--rt-line);
	}
	.story__topic {
		flex: 1;
		min-width: 10rem;
		max-width: 16rem;
	}

	.story__status {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.story__status:empty {
		display: none;
	}
	.story > .story__status {
		padding: var(--rt-space-6);
	}
	.story__status--error {
		color: var(--rt-error);
	}

	.story__deal {
		min-width: 0;
	}
	.story > .story__deal {
		padding: var(--rt-space-5) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
		padding-top: var(--rt-space-5);
	}

	.rail__story {
		padding: 0 var(--rt-gutter);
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

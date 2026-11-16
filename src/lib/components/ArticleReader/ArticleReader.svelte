<script>
	/**
	 * RealTalk ArticleReader — a story's reading view.
	 *  - page (canvas N3): a 240px gutter with the section (Title, Ink 2) and the market's change,
	 *    beside an 820px column: Display headline, dek in Title Ink 2, the author bar (40px mark,
	 *    desk name, "date · read · sources", Save and Share on Wash), the 16:9 figure with its
	 *    caption, then the body.
	 *  - thread (canvas N3b): a toolbar (Back · Save, Share, More), the market tag and "Section ·
	 *    Updated …", Display headline, the body, the author bar (32px mark, a "9 sources" pill
	 *    link), and a Meta note on corrections (rule 03).
	 *  - phone (canvas N10): a sticky bar (Back · Listen, Share, Download, Save) with a Line under
	 *    it — once the headline scrolls away the bar shows it, cut to one line, and keeps only
	 *    Listen and Save. Then the Display headline, the dek in Ink 2, the author (44px avatar or
	 *    the mark, the Verified owner seal if earned, "Updated 3h ago · 6 min read · 9 sources"),
	 *    a full-bleed photo, the body with its section heads, `children` (a figure, a chart), and
	 *    a full-width "9 sources" pill (rule 03). Listen is the 44px Ink play button, never Blue.
	 * The author is a staff desk (the realtalk mark, never an avatar) unless `avatarSrc` is set.
	 * body: paragraphs of plain text; an item { heading } starts a section (Title).
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';
	import Tag from '../Tag/Tag.svelte';

	let {
		variant = 'page', // 'page' | 'thread' | 'phone'
		section = '',
		market = '',
		sentiment = '', // 'up' | 'down' | ''
		sentimentLabel = '',
		kicker = '', // thread: "Markets · Updated 20 minutes ago"
		headline = '',
		dek = '',
		author = '',
		avatarSrc = '',
		meta = '',
		image = '',
		imageAlt = '',
		caption = '',
		body = [],
		sourcesLabel = '',
		sourcesHref = '#',
		note = '',
		verified = false, // phone: the Verified owner seal after a member author's name
		saved = false,
		playing = false,
		onback,
		onsave,
		onshare,
		onmore,
		onlisten,
		ondownload,
		children
	} = $props();

	const thread = $derived(variant === 'thread');
	const phone = $derived(variant === 'phone');

	// Phone: the bar picks up the headline once it has scrolled out from under the bar.
	let headlineEl = $state();
	let pastHeadline = $state(false);
	$effect(() => {
		if (!phone || !headlineEl || typeof IntersectionObserver === 'undefined') return;
		// Watch against whatever actually scrolls the reader (a sheet, a pane, or the page).
		let root = headlineEl.parentElement;
		while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
		const observer = new IntersectionObserver(
			([entry]) =>
				(pastHeadline =
					!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 56),
			{ root: root ?? null, rootMargin: '-56px 0px 0px 0px' }
		);
		observer.observe(headlineEl);
		return () => observer.disconnect();
	});
</script>

{#snippet marketTag()}
	<Tag kind="city" size="plain" label={market}>
		{#if sentiment}<Tag kind="sentiment" direction={sentiment} label={sentimentLabel} />{/if}
	</Tag>
{/snippet}

{#snippet authorBar()}
	<div class="rt-reader__author">
		{#if avatarSrc}
			<Avatar src={avatarSrc} alt="" size={thread ? 32 : 40} />
		{:else}
			<span class="rt-reader__mark" aria-hidden="true"
				><Logo kind="mark" size={thread ? 30 : 37} /></span
			>
		{/if}
		<span class="rt-reader__who"><b>{author}</b><span>{meta}</span></span>
		{#if thread}
			{#if sourcesLabel}
				<a class="rt-reader__sources" href={sourcesHref}
					>{sourcesLabel}<Icon name="chevron-right" size={16} /></a
				>
			{/if}
		{:else}
			<button type="button" class="rt-reader__icon" aria-label="Save" onclick={onsave}
				><Icon name="bookmark" size={18} /></button
			>
			<button type="button" class="rt-reader__icon" aria-label="Share" onclick={onshare}
				><Icon name="share" size={18} /></button
			>
		{/if}
	</div>
{/snippet}

{#snippet paragraphs()}
	{#each body as paragraph, i (i)}
		{#if typeof paragraph === 'object' && paragraph?.heading}
			<h2 class="rt-reader__heading">{paragraph.heading}</h2>
		{:else}
			<p class="rt-reader__body">{paragraph}</p>
		{/if}
	{/each}
{/snippet}

<article class="rt-reader rt-reader--{variant}">
	{#if phone}
		<div class="rt-reader__bar">
			<button type="button" class="rt-reader__icon rt-reader__icon--bare" aria-label="Back" onclick={onback}
				><Icon name="arrow-left" size={22} /></button
			>
			<span class="rt-reader__bar-title" aria-hidden={!pastHeadline}>{pastHeadline ? headline : ''}</span>
			<button
				type="button"
				class="rt-reader__play"
				aria-label={playing ? 'Pause' : 'Listen'}
				aria-pressed={playing}
				onclick={onlisten}><Icon name={playing ? 'pause' : 'play'} size={18} /></button
			>
			{#if !pastHeadline}
				<button type="button" class="rt-reader__icon rt-reader__icon--bare" aria-label="Share" onclick={onshare}
					><Icon name="share" size={20} /></button
				>
				<button
					type="button"
					class="rt-reader__icon rt-reader__icon--bare"
					aria-label="Download for offline"
					onclick={ondownload}><Icon name="download" size={20} /></button
				>
			{/if}
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				class:rt-reader__icon--on={saved}
				aria-label={saved ? 'Saved' : 'Save'}
				aria-pressed={saved}
				onclick={onsave}><Icon name="bookmark" size={20} weight={saved ? 'fill' : 'regular'} /></button
			>
		</div>
		<div class="rt-reader__top">
			<h1 class="rt-reader__headline" bind:this={headlineEl}>{headline}</h1>
			{#if dek}<p class="rt-reader__dek">{dek}</p>{/if}
			<div class="rt-reader__author">
				{#if avatarSrc}
					<Avatar src={avatarSrc} alt="" size={44} />
				{:else}
					<span class="rt-reader__mark" aria-hidden="true"><Logo kind="mark" size={40} /></span>
				{/if}
				<span class="rt-reader__who"
					><b>{author}{#if verified}<Badge kind="verified-owner" />{/if}</b><span>{meta}</span></span
				>
			</div>
		</div>
		{#if image}<img class="rt-reader__bleed" src={image} alt={imageAlt} />{/if}
		<div class="rt-reader__text">
			{@render paragraphs()}
			{@render children?.()}
			{#if sourcesLabel}
				<a class="rt-reader__sources rt-reader__sources--wide" href={sourcesHref}
					>{sourcesLabel}<Icon name="chevron-right" size={18} /></a
				>
			{/if}
			{#if note}<p class="rt-reader__note">{note}</p>{/if}
		</div>
	{:else if thread}
		<div class="rt-reader__toolbar">
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Back"
				onclick={onback}><Icon name="arrow-left" size={22} /></button
			>
			<span class="rt-reader__spacer"></span>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Save"
				onclick={onsave}><Icon name="bookmark" size={20} /></button
			>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Share"
				onclick={onshare}><Icon name="share" size={20} /></button
			>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="More"
				onclick={onmore}><Icon name="more" size={20} /></button
			>
		</div>
		<span class="rt-reader__kicker"
			>{#if market}{@render marketTag()}{/if}{kicker}</span
		>
		<h1 class="rt-reader__headline">{headline}</h1>
		{@render paragraphs()}
		{@render authorBar()}
		{#if note}<p class="rt-reader__note">{note}</p>{/if}
	{:else}
		<div class="rt-reader__gutter">
			{#if section}<span class="rt-reader__section">{section}</span>{/if}
			{#if market}{@render marketTag()}{/if}
		</div>
		<div class="rt-reader__column">
			<h1 class="rt-reader__headline">{headline}</h1>
			{#if dek}<p class="rt-reader__dek">{dek}</p>{/if}
			{@render authorBar()}
			{#if image}
				<figure class="rt-reader__figure">
					<img src={image} alt={imageAlt} />
					{#if caption}<figcaption>{caption}</figcaption>{/if}
				</figure>
			{/if}
			{@render paragraphs()}
		</div>
	{/if}
</article>

<style>
	.rt-reader {
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-reader--page {
		display: grid;
		grid-template-columns: 15rem minmax(0, 51.25rem);
		gap: 2rem;
	}

	.rt-reader--thread {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
	}

	.rt-reader__gutter {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
	}

	.rt-reader__section {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink-2);
	}

	.rt-reader__column {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.rt-reader__headline {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-reader__dek {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink-2);
	}

	/* Reading text keeps Body size on a 28px line. */
	.rt-reader__body {
		margin: 0;
		line-height: var(--rt-title-line);
	}

	.rt-reader__author {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--rt-line);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-reader--thread .rt-reader__author {
		padding: 0.25rem 0 0;
		border: 0;
	}

	.rt-reader__mark {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--rt-ink);
	}

	.rt-reader--thread .rt-reader__mark {
		width: 2rem;
		height: 2rem;
	}

	.rt-reader__who {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-reader__who b {
		font-weight: 600;
	}

	.rt-reader__who span,
	.rt-reader__kicker,
	.rt-reader__note,
	.rt-reader__figure figcaption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-reader__icon {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-reader__icon--bare {
		background: none;
	}

	.rt-reader__icon:focus-visible,
	.rt-reader__sources:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-reader__toolbar {
		display: flex;
		align-items: center;
		margin: 0 -0.75rem;
	}

	.rt-reader__spacer {
		flex: 1;
	}

	.rt-reader__kicker {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.rt-reader__sources {
		position: relative;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2.25rem;
		padding: 0 0.875rem;
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		text-decoration: none;
	}

	.rt-reader__sources::after {
		content: '';
		position: absolute;
		inset: -0.25rem 0;
	}

	.rt-reader__figure {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0;
	}

	.rt-reader__figure img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-reader__note {
		margin: 0;
	}

	/* ---- phone (canvas N10) ---- */
	.rt-reader--phone {
		display: flex;
		flex-direction: column;
	}

	.rt-reader__bar {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.25rem 0.5rem 0.25rem 0.75rem;
		background: var(--rt-screen);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-reader__bar-title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}

	.rt-reader__play {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-ink);
		color: var(--rt-screen);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-reader__play:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-reader__icon--on {
		color: var(--rt-blue-text);
	}

	.rt-reader__top {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem 1.25rem 1.25rem;
	}

	.rt-reader--phone .rt-reader__dek {
		font-size: var(--rt-body-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-reader--phone .rt-reader__author {
		padding: 0.5rem 0 0;
		border: 0;
	}

	.rt-reader--phone .rt-reader__mark {
		width: 2.75rem;
		height: 2.75rem;
	}

	.rt-reader--phone .rt-reader__who b {
		display: inline-flex;
		align-items: center;
		gap: 0.125rem;
	}

	.rt-reader__bleed {
		display: block;
		width: 100%;
		height: 16.25rem;
		object-fit: cover;
	}

	.rt-reader__text {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem 1.25rem 3rem;
	}

	.rt-reader__heading {
		margin: 0.75rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-reader__heading:first-child {
		margin-top: 0;
	}

	.rt-reader__sources--wide {
		justify-content: space-between;
		height: 3.25rem;
		margin-top: 0.5rem;
		padding: 0 1rem;
		font-size: var(--rt-body-size);
	}

	@media (max-width: 767px) {
		.rt-reader--page {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}
	}
</style>

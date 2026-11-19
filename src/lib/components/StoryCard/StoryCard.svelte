<script>
	import { highlight } from '../Highlight/highlight.js';
	/**
	 * RealTalk StoryCard — canvas N10 "Phone articles", the News story list. One story per card,
	 * edge to edge on the screen ground, a Line under it (rule 04: every story looks the same):
	 *  - the author row: a 36px avatar (or the realtalk mark for staff), the name in 600, "3h ago ·
	 *    6 min read" in Meta Ink 2, and a Trending pill at the end when `trending`;
	 *  - the headline in Title — the link to the story (the whole card is its tap target);
	 *  - the dek in Ink 2, three lines at most;
	 *  - an optional 16:9 Squircle 24 photo;
	 *  - the foot: the kicker pill (a market code gets its city tag, `kickerTone="accent"` the
	 *    12% Blue wash, otherwise plain Wash), then Save and Listen (the 44px Ink play button).
	 * No new colors (rule 05): the canvas draws Trending in a purple that isn't a token, so it is
	 * the plain Wash pill with a rising line here; Listen is Ink, never a second filled Blue.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';
	import Tag from '../Tag/Tag.svelte';
	import { cities } from '../Tag/cities.js';

	let {
		href = '#',
		author = '',
		avatarSrc = '',
		staff = false,
		meta = '',
		trending = false,
		headline = '',
		dek = '',
		image = '',
		imageAlt = '',
		kicker = '',
		kickerHref = undefined,
		kickerTone = 'plain', // 'plain' | 'accent' — a known market code always shows its city tag
		saved = false,
		playing = false,
		onsave,
		onlisten,
		onclick
	} = $props();

	const market = $derived(kicker && cities[kicker] ? kicker : '');
</script>

<article class="rt-story-card">
	<header class="rt-story-card__author">
		{#if staff}
			<span class="rt-story-card__mark" aria-hidden="true"><Logo kind="mark" size={20} /></span>
		{:else}
			<Avatar src={avatarSrc} seed={author} alt="" size={36} />
		{/if}
		<span class="rt-story-card__who">
			<b>{author}</b>
			{#if meta}<span class="rt-story-card__meta">{meta}</span>{/if}
		</span>
		{#if trending}
			<Tag><span class="rt-story-card__trending"><Icon name="trend-up" size={14} weight="bold" />Trending</span></Tag>
		{/if}
	</header>

	<a class="rt-story-card__headline" {href} {onclick}><span class="rt-highlight" use:highlight>{headline}</span></a>
	{#if dek}<p class="rt-story-card__dek">{dek}</p>{/if}
	{#if image}<img class="rt-story-card__image" src={image} alt={imageAlt} />{/if}

	<footer class="rt-story-card__foot">
		<span class="rt-story-card__kicker">
			{#if market}
				<Tag kind="city" size="plain" label={market} href={kickerHref} />
			{:else if kicker}
				<Tag kind={kickerTone === 'accent' ? 'accent' : 'plain'} label={kicker} />
			{/if}
		</span>
		<button
			type="button"
			class="rt-story-card__icon"
			aria-label={saved ? 'Saved' : 'Save'}
			aria-pressed={saved}
			onclick={onsave}
		>
			<Icon name="bookmark" size={22} weight={saved ? 'fill' : 'regular'} />
		</button>
		<button
			type="button"
			class="rt-story-card__play"
			aria-label={playing ? 'Pause' : 'Listen'}
			aria-pressed={playing}
			onclick={onlisten}
		>
			<Icon name={playing ? 'pause' : 'play'} size={18} />
		</button>
	</footer>
</article>

<style>
	.rt-story-card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		padding: 1.25rem 1.25rem 0.75rem;
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-story-card__author {
		display: flex;
		align-items: center;
		gap: 0.625rem;
	}

	.rt-story-card__mark {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	.rt-story-card__who {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-story-card__who b {
		font-weight: 600;
	}

	.rt-story-card__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-story-card__trending {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}

	.rt-story-card__headline {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
		text-decoration: none;
	}

	/* The whole card is the headline's tap target; Save, Listen and the kicker sit above it. */
	.rt-story-card__headline::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.rt-story-card__headline:focus-visible {
		outline: none;
	}

	.rt-story-card:has(.rt-story-card__headline:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}

	.rt-story-card__dek {
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
		margin: 0;
		color: var(--rt-ink-2);
	}

	.rt-story-card__image {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-story-card__foot {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.rt-story-card__kicker {
		flex: 1;
		display: flex;
	}

	.rt-story-card__kicker,
	.rt-story-card__icon,
	.rt-story-card__play {
		position: relative;
		z-index: 1;
	}

	.rt-story-card__icon,
	.rt-story-card__play {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 0;
		border-radius: 50%;
		cursor: pointer;
	}

	.rt-story-card__icon {
		background: none;
		color: var(--rt-ink);
	}

	.rt-story-card__icon[aria-pressed='true'] {
		color: var(--rt-blue-text);
	}

	.rt-story-card__play {
		background: var(--rt-ink);
		color: var(--rt-screen);
	}

	.rt-story-card__icon:focus-visible,
	.rt-story-card__play:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 767px) {
		.rt-story-card__image {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>

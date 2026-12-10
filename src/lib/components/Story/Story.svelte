<script>
	import { highlight } from '../Highlight/highlight.js';
	/**
	 * RealTalk Story — the story units from canvas N0 "Story units" (rule 04: every story looks
	 * the same; only the headline size changes with its slot). The whole story is one link.
	 *
	 *  - lead:     optional `media` (N1's rent chart), Kicker, Display headline, dek, then the
	 *              Byline with the market's change at the right ("PHX ↗3.1%").
	 *  - standard: a 16:9 Squircle 24 image, blue Kicker, Title headline, dek, Byline.
	 *  - headline: Title headline and Byline. Line on top. No image.
	 *  - row:      a 120 × 90 thumbnail beside a blue Kicker, Body 600 headline and a plain meta
	 *              line. Line on top.
	 *  - compact:  Body 600 headline and Byline. Line on top. For rails and menus; `faces` swaps
	 *              the Byline for a 22px avatar stack and the meta text (N3b "Today in PHX").
	 *
	 * Kickers: plain ("Market wrap") is Ink 2; `kickerTone="blue"` ("Member analysis") is Blue
	 * Text 600. Bylines: `staff` shows the realtalk mark, otherwise `avatarSrc`; `verified`
	 * adds the Verified owner seal.
	 */
	import Byline from '../Byline/Byline.svelte';
	import Kicker from '../Kicker/Kicker.svelte';
	import Tag from '../Tag/Tag.svelte';
	import AvatarGroup from '../Avatar/AvatarGroup.svelte';

	let {
		variant = 'headline', // 'lead' | 'standard' | 'headline' | 'row' | 'compact'
		href = '#',
		kicker = '',
		kickerTone = 'plain', // 'plain' | 'blue'
		headline = '',
		dek = '',
		image = '',
		imageAlt = '',
		sentiment = '', // 'up' | 'down' | ''
		sentimentLabel = '',
		market = '', // lead: a market code ('PHX') shown as a city tag around the sentiment
		author = '',
		outlet = '',
		time = '',
		avatarSrc = '',
		staff = false,
		verified = false,
		sourcesHref = '',
		date = '',
		faces = [], // compact: [{ src, alt }]
		divider = true,
		media,
		onclick
	} = $props();

	const lined = $derived(divider && variant !== 'lead' && variant !== 'standard');
</script>

<a
	{href}
	class="rt-story rt-story--{variant}"
	class:rt-story--divider={lined}
	class:rt-story--text-only={variant === 'row' && !image}
	{onclick}
>
	{#if variant === 'row' && image}
		<span class="rt-story__frame rt-story__thumb"><img src={image} alt={imageAlt} /></span>
	{/if}

	<span class="rt-story__words">
		{#if variant === 'lead' && media}<span class="rt-story__media">{@render media()}</span>{/if}
		{#if variant === 'standard' && image}
			<span class="rt-story__frame rt-story__image"><img src={image} alt={imageAlt} /></span>
		{/if}

		{#if kicker}<Kicker label={kicker} tone={kickerTone} />{/if}
		<span class="rt-story__headline"><span class="rt-highlight" use:highlight>{headline}</span></span>
		{#if dek && (variant === 'lead' || variant === 'standard')}
			<span class="rt-story__dek">{dek}</span>
		{/if}

		{#if variant === 'row'}
			<span class="rt-story__meta">{[author, time].filter(Boolean).join(' · ')}</span>
		{:else if faces.length}
			<span class="rt-story__meta rt-story__meta--faces">
				<AvatarGroup people={faces} size={22} />{time}
			</span>
		{:else if author || time || sourcesHref}
			<span class="rt-story__foot">
				<Byline {avatarSrc} {author} {outlet} {time} {staff} {verified} {sourcesHref} {date} />
				{#if market}
					<Tag kind="city" size="plain" label={market}>
						{#if sentiment}<Tag
								kind="sentiment"
								direction={sentiment}
								label={sentimentLabel}
							/>{/if}
					</Tag>
				{:else if sentiment}
					<Tag kind="sentiment" direction={sentiment} label={sentimentLabel} />
				{/if}
			</span>
		{/if}
	</span>
</a>

<style>
	.rt-story {
		--rt-story-phone-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		display: flex;
		flex-direction: column;
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-story:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-story--divider {
		padding: 1rem 0;
		border-top: 1px solid var(--rt-line);
	}

	:global(.rt-section-head) + .rt-story--divider {
		border-top: 0;
	}

	.rt-story__words {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-width: 0;
	}

	.rt-story--lead .rt-story__words {
		gap: 0.75rem;
	}

	.rt-story--standard .rt-story__words {
		gap: 0.625rem;
	}

	/* Standard: the headline tucks 6px closer to its kicker. */
	.rt-story--standard .rt-story__headline {
		margin-top: -0.375rem;
	}

	.rt-story__media {
		display: block;
		margin-bottom: 0.25rem;
	}

	.rt-story__frame {
		display: block;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	@media (max-width: 767px) {
		.rt-story__frame {
			border-radius: var(--rt-story-phone-radius);
		}
	}

	.rt-story__frame img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-story__image {
		width: 100%;
		aspect-ratio: 16 / 9;
	}

	.rt-story--row {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: 1rem;
	}

	.rt-story--row.rt-story--text-only {
		grid-template-columns: minmax(0, 1fr);
	}

	.rt-story__thumb {
		width: 7.5rem;
		height: 5.625rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-story__frame img {
			transition: transform 450ms cubic-bezier(0.25, 1, 0.5, 1);
		}

		.rt-story:hover .rt-story__frame img,
		.rt-story:focus-visible .rt-story__frame img {
			transform: scale(1.04);
			transition-duration: 250ms;
		}
	}

	.rt-story__headline {
		font-weight: 600;
	}

	.rt-story--lead .rt-story__headline {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-story--standard .rt-story__headline,
	.rt-story--headline .rt-story__headline {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-story__dek {
		color: var(--rt-ink-2);
	}

	.rt-story__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.rt-story__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-story__meta--faces {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
</style>

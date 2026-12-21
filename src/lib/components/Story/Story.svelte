<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import { highlight } from '../Highlight/highlight.js';
	import Byline from '../Byline/Byline.svelte';
	import Tag from '../Tag/Tag.svelte';
	import AvatarGroup from '../Avatar/AvatarGroup.svelte';

	let {
		variant = 'headline',
		href = '#',
		headline = '',
		dek = '',
		image = '',
		imageAlt = '',
		sentiment = '',
		sentimentLabel = '',
		market = '',
		author = '',
		outlet = '',
		time = '',
		avatarSrc = '',
		staff = false,
		verified = false,
		sourcesHref = '',
		date = '',
		faces = [],
		divider = true,
		loading = false,
		media,
		onclick
	} = $props();

	const lined = $derived(divider && variant !== 'lead' && variant !== 'standard');
</script>

<svelte:element
	this={href ? 'a' : 'div'}
	{href}
	class="rt-story rt-story--{variant}"
	class:rt-story--divider={lined}
	class:rt-story--text-only={variant === 'row' && !image && !loading}
	{onclick}
>
	{#if variant === 'row' && loading}
		<span class="rt-story__frame rt-story__thumb"><Skeleton kind="block" /></span>
	{:else if variant === 'row' && image}
		<span class="rt-story__frame rt-story__thumb"><img src={image} alt={imageAlt} /></span>
	{/if}

	<span class="rt-story__words">
		{#if variant === 'lead' && media}<span class="rt-story__media">{@render media()}</span>{/if}
		{#if variant === 'standard' && image}
			<span class="rt-story__frame rt-story__image"><img src={image} alt={imageAlt} /></span>
		{/if}

		<span class="rt-story__headline">{#if loading}<Skeleton lines={2} />{:else}<span class="rt-highlight" use:highlight>{headline}</span>{/if}</span>
		{#if loading && variant === 'standard'}
			<span class="rt-story__dek"><Skeleton lines={2} /></span>
		{:else if dek && (variant === 'lead' || variant === 'standard')}
			<span class="rt-story__dek">{dek}</span>
		{/if}

		{#if loading}
			<span class="rt-story__meta"><Skeleton width="8rem" /></span>
		{:else if variant === 'row'}
			<span class="rt-story__meta">{[author, time].filter(Boolean).join(' · ')}</span>
		{:else if faces.length}
			<span class="rt-story__meta rt-story__meta--faces">
				<AvatarGroup people={faces} />{time}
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
</svelte:element>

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
		gap: var(--rt-space-2);
		min-width: 0;
	}

	.rt-story--lead .rt-story__words {
		gap: 0.75rem;
	}

	.rt-story--standard .rt-story__words {
		gap: var(--rt-space-3);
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
			transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
		}

		.rt-story:hover .rt-story__frame img,
		.rt-story:focus-visible .rt-story__frame img {
			transform: scale(1.04);
			transition-duration: var(--rt-motion);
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

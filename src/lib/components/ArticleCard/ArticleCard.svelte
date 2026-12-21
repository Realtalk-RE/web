<script>
	import { highlight } from '../Highlight/highlight.js';
	import Card from '../Card/Card.svelte';
	import Tag from '../Tag/Tag.svelte';
	import Byline from '../Byline/Byline.svelte';
	import LiveIndicator from '../LiveIndicator/LiveIndicator.svelte';

	let {
		topicLabel = '',
		headline = '',
		dek = '',
		sentiment = '',
		sentimentLabel = '',
		live = false,
		liveLabel = 'Live',
		avatarSrc = '',
		author = '',
		outlet = '',
		time = '',
		sourcesHref = '',
		date = '',
		onclick,
		media: mediaSnippet
	} = $props();
</script>

<Card padding="1.25rem" media={mediaSnippet}>
	<button type="button" class="rt-article-card" {onclick} disabled={!onclick}>
		<div class="rt-article-card__tags">
			{#if topicLabel}<Tag kind="plain" label={topicLabel} />{/if}
			{#if sentiment}<Tag kind="sentiment" direction={sentiment} label={sentimentLabel} />{/if}
			{#if live}<LiveIndicator label={liveLabel} />{/if}
		</div>

		{#if headline}<h3 class="rt-article-card__headline"><span class="rt-highlight" use:highlight>{headline}</span></h3>{/if}
		{#if dek}<p class="rt-article-card__dek">{dek}</p>{/if}

		<div class="rt-article-card__byline">
			<Byline {avatarSrc} {author} {outlet} {time} {sourcesHref} {date} />
		</div>
	</button>
</Card>

<style>
	.rt-article-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		gap: 0.5rem;
		width: 100%;
		text-align: left;
		background: none;
		border: none;
		padding: 0;
		font-family: var(--rt-font-family);
		cursor: pointer;
	}

	.rt-article-card:disabled {
		cursor: default;
	}

	.rt-article-card__tags {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.rt-article-card__headline {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}

	.rt-article-card__dek {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
	}

	.rt-article-card__byline {
		margin-top: 0.5rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--rt-line);
	}
</style>

<script>
	/**
	 * RealTalk Byline — canvas N0 "Bylines and sources · rule 03". One Meta line in Ink 2:
	 *  - staff:  the realtalk mark (never an avatar), then the name — "RealTalk · Nov 10 · 6 min".
	 *  - member: an 18px avatar, the handle, the Verified owner seal if earned, then the time.
	 * The name is Ink 600; everything after it follows a "·".
	 * Source line (rule 03, under every chart and number): "Sources · Zillow, Redfin · data
	 * through Oct 31, 2026" — Sources is a Blue Text link when `sourcesHref` is set.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Logo from '../Logo/Logo.svelte';

	let {
		avatarSrc = '',
		author = '',
		outlet = '',
		time = '',
		staff = false,
		verified = false,
		sourcesHref = '',
		sources = '',
		date = ''
	} = $props();

	const meta = $derived([outlet, time].filter(Boolean));
	const cited = $derived([sources, date].filter(Boolean));
</script>

<div class="rt-byline">
	{#if author || meta.length}
		<p class="rt-byline__line">
			{#if staff}
				<span class="rt-byline__mark" aria-hidden="true"><Logo kind="mark" size={16} /></span>
			{:else if avatarSrc}
				<Avatar src={avatarSrc} seed={author} alt="" size={18} />
			{/if}
			{#if author}<b class="rt-byline__author">{author}</b>{/if}
			{#if verified}<Badge kind="verified-owner" />{/if}
			{#each meta as part, i (i)}<span>{author || i ? '· ' : ''}{part}</span>{/each}
		</p>
	{/if}
	{#if sourcesHref || cited.length}
		<p class="rt-byline__line rt-byline__line--sources">
			{#if sourcesHref}<a class="rt-byline__sources" href={sourcesHref}>Sources</a>{/if}
			{#each cited as part, i (i)}<span>{sourcesHref || i ? ' · ' : ''}{part}</span>{/each}
		</p>
	{/if}
</div>

<style>
	.rt-byline {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}

	.rt-byline__line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem;
		margin: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-byline__line--sources {
		display: block;
	}

	.rt-byline__mark {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1rem;
		height: 1rem;
		color: var(--rt-ink);
	}

	.rt-byline__author {
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-byline__sources {
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	@media (hover: hover) {
		.rt-byline__sources:hover {
			color: var(--rt-ink);
		}
	}

	.rt-byline__sources:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

<script>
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

<span class="rt-byline">
	{#if author || meta.length}
		<span class="rt-byline__line">
			{#if staff}
				<span class="rt-byline__mark" aria-hidden="true"><Logo kind="mark" size={16} /></span>
			{:else if avatarSrc}
				<Avatar src={avatarSrc} seed={author} alt="" stock={false} size={16} />
			{/if}
			{#if author}<b class="rt-byline__author">{author}</b>{/if}
			{#if verified}<Badge kind="verified-owner" />{/if}
			{#each meta as part, i (i)}<span>{author || i ? '· ' : ''}{part}</span>{/each}
		</span>
	{/if}
	{#if sourcesHref || cited.length}
		<span class="rt-byline__line rt-byline__line--sources">
			{#if sourcesHref}<a class="rt-byline__sources" href={sourcesHref}>Sources</a>{/if}
			{#each cited as part, i (i)}<span>{sourcesHref || i ? ' · ' : ''}{part}</span>{/each}
		</span>
	{/if}
</span>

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
		gap: 0.25rem;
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
		position: relative;
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	.rt-byline__sources::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100%, 2.75rem);
		height: 2.75rem;
		translate: -50% -50%;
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

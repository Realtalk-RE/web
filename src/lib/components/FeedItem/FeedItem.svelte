<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Avatar from '../Avatar/Avatar.svelte';

	let {
		href = '#',
		headline = '',
		image = '',
		imageAlt = '',
		author = '',
		avatarSrc = '',
		subtitle = '',
		time = '',
		loading = false,
		onclick
	} = $props();
</script>

<a {href} class="rt-feed-item" {onclick}>
	{#if loading}
		<span class="rt-feed-item__media"><Skeleton kind="block" /></span>
	{:else if image}
		<span class="rt-feed-item__media"><img src={image} alt={imageAlt} loading="lazy" /></span>
	{/if}

	<span class="rt-feed-item__headline">{#if loading}<Skeleton width="100%" lines={2} />{:else}{headline}{/if}</span>

	<span class="rt-feed-item__meta">
		{#if loading}
			<Skeleton kind="circle" height="1.25rem" />
			<Skeleton width="9rem" />
		{:else}
		<Avatar src={avatarSrc} alt={author} initials={author.slice(0, 1)} seed={author} size={20} />
		<span class="rt-feed-item__author">{author}</span>
		{#if time}<span class="rt-feed-item__dot">·</span><span class="rt-feed-item__time">{time}</span>{/if}
		{#if subtitle}<span class="rt-feed-item__dot">·</span><span class="rt-feed-item__subtitle">{subtitle}</span>{/if}
		{/if}
	</span>
</a>

<style>
	.rt-feed-item {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		padding: var(--rt-space-3) 0;
		box-sizing: border-box;
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
	}
	.rt-feed-item:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-feed-item__meta {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		min-width: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-feed-item__author {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-feed-item__dot,
	.rt-feed-item__time {
		flex: none;
	}
	.rt-feed-item__subtitle {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-feed-item__media {
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 9;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-feed-item__media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-feed-item__media img {
			transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.rt-feed-item:hover .rt-feed-item__media img,
		.rt-feed-item:focus-visible .rt-feed-item__media img {
			transform: scale(1.04);
			transition-duration: var(--rt-motion);
		}
	}

	.rt-feed-item__headline {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
</style>

<script>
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
		onclick
	} = $props();
</script>

<a {href} class="rt-feed-item" {onclick}>
	<span class="rt-feed-item__head">
		<Avatar src={avatarSrc} alt={author} initials={author.slice(0, 1)} seed={author} size={40} />
		<span class="rt-feed-item__who">
			<span class="rt-feed-item__line">
				<span class="rt-feed-item__author">{author}</span>
				{#if time}<span class="rt-feed-item__time">· {time}</span>{/if}
			</span>
			{#if subtitle}<span class="rt-feed-item__subtitle">{subtitle}</span>{/if}
		</span>
	</span>

	{#if image}
		<span class="rt-feed-item__media"><img src={image} alt={imageAlt} loading="lazy" /></span>
	{/if}

	<span class="rt-feed-item__headline">{headline}</span>
</a>

<style>
	.rt-feed-item {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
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

	.rt-feed-item__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.rt-feed-item__who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-feed-item__line {
		display: flex;
		align-items: baseline;
		gap: var(--rt-space-1);
		min-width: 0;
		font-size: 1rem;
		line-height: 1.5rem;
	}
	.rt-feed-item__author {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-feed-item__time,
	.rt-feed-item__subtitle {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.rt-feed-item__time {
		flex: none;
	}
	.rt-feed-item__subtitle {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-feed-item__media {
		display: block;
		overflow: hidden;
		aspect-ratio: 7 / 8;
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
			transition: transform 450ms cubic-bezier(0.25, 1, 0.5, 1);
		}
		.rt-feed-item:hover .rt-feed-item__media img,
		.rt-feed-item:focus-visible .rt-feed-item__media img {
			transform: scale(1.04);
			transition-duration: 250ms;
		}
	}

	.rt-feed-item__headline {
		font-size: 1rem;
		line-height: 1.5rem;
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
</style>

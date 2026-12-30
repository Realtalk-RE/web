<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';

	let {
		variant = 'card',
		href = '',
		external = false,
		image = '',
		title = '',
		channel = '',
		channelAvatarSrc = '',
		views = '',
		time = '',
		meta = '',
		duration = '',
		progress = 0,
		locked = false,
		lockLabel = 'Mentees',
		loading = false,
		onplay
	} = $props();

	const line = $derived(meta || [channel, views, time].filter(Boolean).join(' · '));
	const linkAttributes = $derived(
		href ? { href, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) } : {}
	);
</script>

{#if variant === 'row'}
	<a class="rt-video-row" href={href || '#'}>
		<span class="rt-video-row__thumb" class:rt-video-row__thumb--locked={locked}>
			<img src={image} alt="" />
			{#if locked}
				<span class="rt-video__lock"><Icon name="lock" size={12} stroke={2.5} />{lockLabel}</span>
			{/if}
			{#if duration}<span class="rt-video__duration rt-video__duration--small">{duration}</span
				>{/if}
		</span>
		<span class="rt-video-row__words">
			<b>{title}</b>
			<span class="rt-video__meta">{line}</span>
		</span>
	</a>
{:else}
	<svelte:element
		this={href ? 'a' : 'button'}
		class="rt-video-card"
		class:rt-video-card--tile={variant === 'tile'}
		type={href ? undefined : 'button'}
		onclick={onplay}
		{...linkAttributes}
	>
		<span class="rt-video-card__thumb">
			{#if loading}
				<span class="rt-video-card__frame"><Skeleton kind="block" /></span>
			{:else}
				<img src={image} alt="" />
			{/if}
			<span class="rt-video__play" data-theme="light"
				><Icon name="play" size={variant === 'tile' ? 14 : 22} /></span
			>
			{#if duration}<span class="rt-video__duration">{duration}</span>{/if}
			{#if progress > 0}
				<span class="rt-video-card__progress" aria-hidden="true">
					<span style:width="{progress * 100}%"></span>
				</span>
			{/if}
		</span>
		<span class="rt-video-card__about">
			{#if channelAvatarSrc}<Avatar src={channelAvatarSrc} seed={channel} alt="" stock={false} size={40} />{/if}
			<span class="rt-video-card__words">
				<b>{#if loading}<Skeleton width="100%" lines={2} />{:else}{title}{/if}</b>
				<span class="rt-video__meta">{#if loading}<Skeleton width="8rem" />{:else}{line}{/if}</span>
			</span>
		</span>
	</svelte:element>
{/if}

<style>
	.rt-video-card,
	.rt-video-row {
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-video__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-video-card {
		display: block;
		width: 100%;
		padding: 0.5rem;
		border: 0;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}
	.rt-video-card:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-video-card__thumb {
		position: relative;
		display: block;
		overflow: hidden;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-video-card__thumb img,
	.rt-video-card__frame {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-video-card__thumb img {
			transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.rt-video-card:hover .rt-video-card__thumb img,
		.rt-video-card:focus-visible .rt-video-card__thumb img {
			transform: scale(1.04);
			transition-duration: var(--rt-motion);
		}
	}

	.rt-video__play {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 4rem;
		height: 4rem;
		border-radius: 50%;
		background: rgba(11, 18, 32, 0.62);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		color: var(--rt-on-cta);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-video__duration {
		position: absolute;
		right: 0.875rem;
		bottom: 0.875rem;
		height: 1.625rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: rgba(11, 18, 32, 0.62);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}
	.rt-video__duration--small {
		right: 0.5rem;
		bottom: 0.5rem;
		height: 1.375rem;
		padding: 0 0.5rem;
		line-height: 1.375rem;
	}
	.rt-video-card__progress {
		position: absolute;
		left: 1.25rem;
		right: 1.25rem;
		bottom: 0.375rem;
		height: 3px;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-on-cta) 45%, transparent);
	}
	.rt-video-card__progress span {
		display: block;
		height: 3px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-on-cta);
	}

	.rt-video-card__about {
		display: flex;
		gap: 0.75rem;
		padding: 1rem 0.5rem 0.5rem;
	}

	.rt-video-card--tile {
		padding: 0;
		background: none;
		border-radius: 0;
		box-shadow: none;
	}
	.rt-video-card--tile .rt-video-card__thumb {
		border-radius: var(--rt-radius-squircle-24);
	}
	@media (max-width: 1023px) {
		.rt-video-card--tile .rt-video-card__thumb {
			border-radius: 0.75rem;
		}
	}
	.rt-video-card--tile .rt-video-card__about {
		padding: 0.75rem 0 0;
	}
	.rt-video-card--tile .rt-video__play,
	.rt-video-card--tile:hover .rt-video__play,
	.rt-video-card--tile:focus-visible .rt-video__play {
		left: 0.875rem;
		top: auto;
		bottom: 0.875rem;
		width: 2rem;
		height: 2rem;
		transform: none;
	}
	.rt-video-card--tile .rt-video__duration {
		right: auto;
		left: 3.375rem;
		bottom: 1.0625rem;
	}
	.rt-video-card__words,
	.rt-video-row__words {
		display: flex;
		flex-direction: column;
	}

	.rt-video-card__words {
		flex: 1;
		min-width: 0;
	}

	.rt-video-row {
		display: flex;
		gap: 1rem;
		text-decoration: none;
	}
	.rt-video-row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-video-row__thumb {
		position: relative;
		flex: none;
		width: 10.5rem;
		height: 5.9375rem;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-video-row__thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transform: scale(1.04);
	}
	.rt-video-row__thumb--locked img {
		filter: blur(6px);
	}
	.rt-video__lock {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 1.75rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		white-space: nowrap;
	}
	.rt-video-row__words {
		gap: 0.25rem;
		padding-top: 0.25rem;
	}
</style>

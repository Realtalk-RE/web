<script>
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	/**
	 * RealTalk VideoCard — canvas artboard 10 "Video cards".
	 *  - variant 'card': an 8px-inset Lift card, a 16:9 thumbnail (radius 40 − 8), a frosted
	 *    64px play button, the duration chip, how far you've watched, then the channel avatar,
	 *    title and "channel · views · when".
	 *  - variant 'row' ("Up next"): a 168 × 95 Squircle 24 thumbnail with its duration, the
	 *    title and meta beside it. `locked` blurs the thumbnail under a "Mentees" chip.
	 */
	let {
		variant = 'card',
		href = '#',
		image = '',
		title = '',
		channel = '',
		channelAvatarSrc = '',
		views = '',
		time = '',
		meta = '', // overrides channel · views · time
		duration = '',
		progress = 0, // 0..1, how much you've watched
		locked = false,
		lockLabel = 'Mentees',
		onplay
	} = $props();

	const line = $derived(meta || [channel, views, time].filter(Boolean).join(' · '));
</script>

{#if variant === 'row'}
	<a class="rt-video-row" {href}>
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
	<article class="rt-video-card">
		<button
			type="button"
			class="rt-video-card__thumb"
			aria-label="Play {title}{duration ? `, ${duration}` : ''}"
			onclick={onplay}
		>
			<img src={image} alt="" />
			<span class="rt-video__play"><Icon name="play" size={22} /></span>
			{#if duration}<span class="rt-video__duration">{duration}</span>{/if}
			{#if progress > 0}
				<span class="rt-video-card__progress" aria-hidden="true">
					<span style:width="{progress * 100}%"></span>
				</span>
			{/if}
		</button>
		<div class="rt-video-card__about">
			{#if channelAvatarSrc}<Avatar src={channelAvatarSrc} alt="" size={40} />{/if}
			<div class="rt-video-card__words">
				<b>{title}</b>
				<span class="rt-video__meta">{line}</span>
			</div>
		</div>
	</article>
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

	/* Card */
	.rt-video-card {
		padding: 0.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-video-card__thumb {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.rt-video-card__thumb img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-video-card__thumb:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
	}

	/* Over-photo chrome stays light-on-dark in both themes. */
	.rt-video__play {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 4rem;
		height: 4rem;
		border-radius: 50%;
		background: color-mix(in srgb, var(--rt-on-cta) 82%, transparent);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: var(--rt-shadow-raise);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-video__duration {
		position: absolute;
		right: 0.875rem;
		bottom: 0.875rem;
		height: 1.625rem;
		padding: 0 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: rgba(11, 18, 32, 0.62);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: 1.625rem;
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
	.rt-video-card__words,
	.rt-video-row__words {
		display: flex;
		flex-direction: column;
	}

	/* Row */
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
		gap: 0.375rem;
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

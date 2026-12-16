<script>
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	/**
	 * RealTalk VideoPlayer — canvas artboard 10 "Player". A 16:9 stage (Squircle 32 on Ink) with
	 * the poster; paused shows a frosted 80px play button. Along the bottom, over a dark
	 * gradient: the caption, a scrubber split into chapter segments with a thumb, then Play,
	 * Back 10, time · chapter, CC, speed and Full screen. Under the stage: the title, meta with
	 * the market link, the channel with Follow, and a Chapters list beside it.
	 *
	 * chapters: [{ at: seconds, title, caption? }] — the caption shows while CC is on.
	 * Without a video source the player runs the timeline itself, as the canvas does.
	 */
	let {
		posterSrc = '',
		title = '',
		views = '',
		date = '',
		cityLabel = '',
		cityHref = '#',
		channelName = '',
		channelAvatarSrc = '',
		followers = 0,
		isFollowing = false,
		duration = 0, // seconds
		chapters = [],
		time = $bindable(0),
		playing = $bindable(false),
		captions = $bindable(true),
		onfollow,
		onfullscreen
	} = $props();

	let speed = $state(1);
	const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
	const index = $derived(chapters.reduce((at, c, i) => (time >= c.at ? i : at), 0));
	const chapter = $derived(chapters[index]);
	const segments = $derived(
		chapters.map((c, i) => {
			const end = chapters[i + 1]?.at ?? duration;
			return {
				title: c.title,
				size: end - c.at,
				fill: Math.max(0, Math.min(1, (time - c.at) / (end - c.at || 1)))
			};
		})
	);

	const seek = (t) => (time = Math.max(0, Math.min(duration, t)));
	function toggle() {
		if (time >= duration) time = 0;
		playing = !playing;
	}
	function onscrub(event) {
		const box = event.currentTarget.getBoundingClientRect();
		seek(((event.clientX - box.left) / box.width) * duration);
	}
	function onscrubkey(event) {
		if (event.key === 'ArrowRight') seek(time + 5);
		else if (event.key === 'ArrowLeft') seek(time - 5);
		else return;
		event.preventDefault();
	}

	$effect(() => {
		if (!playing) return;
		const tick = setInterval(() => {
			const next = time + 0.25 * speed;
			if (next >= duration) {
				time = duration;
				playing = false;
			} else time = next;
		}, 250);
		return () => clearInterval(tick);
	});
</script>

<div class="rt-video-player">
	<div class="rt-video-player__stage" data-theme="light">
		<img
			class="rt-video-player__poster"
			class:rt-video-player__poster--playing={playing}
			src={posterSrc}
			alt=""
		/>
		<button
			type="button"
			class="rt-video-player__surface"
			aria-label={playing ? 'Pause' : 'Play'}
			onclick={toggle}
		></button>
		{#if !playing}
			<button type="button" class="rt-video-player__big-play" aria-label="Play" onclick={toggle}>
				<Icon name="play" size={28} />
			</button>
		{/if}

		<div class="rt-video-player__chrome">
			{#if captions && chapter?.caption}
				<span class="rt-video-player__caption">{chapter.caption}</span>
			{/if}
			<div
				class="rt-video-player__scrub"
				role="slider"
				tabindex="0"
				aria-label="Seek"
				aria-valuemin="0"
				aria-valuemax={duration}
				aria-valuenow={Math.round(time)}
				aria-valuetext="{fmt(time)} / {fmt(duration)}"
				onclick={onscrub}
				onkeydown={onscrubkey}
			>
				{#each segments as segment (segment.title)}
					<span class="rt-video-player__segment" style:flex={segment.size} title={segment.title}>
						<span style:width="{segment.fill * 100}%"></span>
					</span>
				{/each}
				<span class="rt-video-player__thumb" style:left="{(time / (duration || 1)) * 100}%"></span>
			</div>
			<div class="rt-video-player__controls">
				<button type="button" aria-label={playing ? 'Pause' : 'Play'} onclick={toggle}>
					<Icon name={playing ? 'pause' : 'play'} size={22} />
				</button>
				<button type="button" aria-label="Back 10 seconds" onclick={() => seek(time - 10)}>
					<Icon name="back-10" size={22} />
				</button>
				<span class="rt-video-player__time">{fmt(time)} / {fmt(duration)}</span>
				{#if chapter}<span class="rt-video-player__chapter-now">· {chapter.title}</span>{/if}
				<span class="rt-video-player__spacer"></span>
				<button
					type="button"
					class="rt-video-player__text-button"
					aria-label="Captions"
					aria-pressed={captions}
					onclick={() => (captions = !captions)}
				>
					<span class="rt-video-player__cc" class:rt-video-player__cc--on={captions}>CC</span>
				</button>
				<button
					type="button"
					class="rt-video-player__text-button"
					aria-label="Playback speed"
					onclick={() => (speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)}
				>
					{speed}×
				</button>
				<button type="button" aria-label="Full screen" onclick={onfullscreen}>
					<Icon name="fullscreen" size={20} />
				</button>
			</div>
		</div>
	</div>

	<div class="rt-video-player__below">
		<div class="rt-video-player__about">
			<h2 class="rt-video-player__title">{title}</h2>
			<span class="rt-video-player__meta">
				{[views && `${views} views`, date].filter(Boolean).join(' · ')}
				{#if cityLabel}· <a href={cityHref}>{cityLabel}</a>{/if}
			</span>
			<div class="rt-video-player__channel">
				<span class="rt-video-player__channel-avatar">
					<Avatar src={channelAvatarSrc} seed={channelName} alt="" size={48} />
				</span>
				<span class="rt-video-player__channel-words">
					<b>{channelName}</b>
					<span>{followers.toLocaleString('en-US')} followers</span>
				</span>
				<Button variant={isFollowing ? 'tertiary' : 'secondary'} size="compact" onclick={onfollow}>
					{isFollowing ? 'Following' : 'Follow'}
				</Button>
			</div>
		</div>

		{#if chapters.length}
			<div class="rt-video-player__chapters">
				<span class="rt-video-player__chapters-title">Chapters</span>
				{#each chapters as c, i (c.title)}
					<button
						type="button"
						class="rt-video-player__chapter"
						aria-current={i === index ? 'true' : undefined}
						onclick={() => seek(c.at)}
					>
						<span class="rt-video-player__at">{fmt(c.at)}</span>
						{c.title}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.rt-video-player {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	/* Stage: pinned to the light palette so Ink is always the dark scrim. */
	.rt-video-player__stage {
		position: relative;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		color: var(--rt-on-cta);
	}
	.rt-video-player__poster {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform var(--rt-motion-slow) ease-out;
	}
	.rt-video-player__poster--playing {
		transform: scale(1.04);
	}
	.rt-video-player__surface {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.rt-video-player__big-play {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 5rem;
		height: 5rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--rt-on-cta) 82%, transparent);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: var(--rt-shadow-raise);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-video-player__chrome {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 1rem 1.5rem;
		background: color-mix(in srgb, var(--rt-ink) 30%, transparent);
		backdrop-filter: blur(20px);
		-webkit-backdrop-filter: blur(20px);
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		pointer-events: none;
	}
	.rt-video-player__caption {
		align-self: center;
		padding: var(--rt-space-2) var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 72%, transparent);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.rt-video-player__scrub {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		height: 1.25rem;
		cursor: pointer;
		pointer-events: auto;
	}
	.rt-video-player__segment {
		height: 4px;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-on-cta) 35%, transparent);
	}
	.rt-video-player__segment span {
		display: block;
		height: 4px;
		background: var(--rt-on-cta);
	}
	.rt-video-player__thumb {
		position: absolute;
		top: 3px;
		width: 14px;
		height: 14px;
		margin-left: -7px;
		border-radius: 50%;
		background: var(--rt-on-cta);
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-video-player__controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		pointer-events: auto;
	}
	.rt-video-player__controls button {
		min-width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-video-player__controls .rt-video-player__text-button {
		padding: 0 0.5rem;
		font: inherit;
		font-weight: 600;
	}
	.rt-video-player__time {
		font-weight: 600;
	}
	.rt-video-player__chapter-now {
		color: color-mix(in srgb, var(--rt-on-cta) 80%, transparent);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.rt-video-player__spacer {
		flex: 1;
	}
	.rt-video-player__cc {
		height: 1.375rem;
		padding: 0 var(--rt-space-2);
		border-radius: 0.375rem;
		box-shadow: inset 0 0 0 2px var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: 1.375rem;
		font-weight: 600;
	}
	.rt-video-player__cc--on {
		background: var(--rt-on-cta);
		color: var(--rt-ink);
	}
	.rt-video-player button:focus-visible,
	.rt-video-player__scrub:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}

	.rt-video-player__below {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: 2rem;
		align-items: start;
	}
	@media (max-width: 52rem) {
		.rt-video-player__below {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.rt-video-player__about {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.rt-video-player__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-video-player__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-video-player__meta a {
		color: var(--rt-blue-text);
		font-weight: 600;
		text-decoration: none;
	}
	.rt-video-player__channel {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-video-player__channel-avatar {
		display: flex;
		border-radius: 50%;
		box-shadow:
			0 0 0 3px var(--rt-paper),
			var(--rt-shadow-raise);
	}
	.rt-video-player__channel-words {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.rt-video-player__channel-words b {
		font-weight: 600;
	}
	.rt-video-player__channel-words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Chapters: an outlined panel, rows at its radius − 8. */
	.rt-video-player__chapters {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.5rem;
		border: 1px solid var(--rt-line);
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-video-player__chapters-title {
		padding: 0.5rem 0.75rem 0.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-video-player__chapter {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		min-height: 2.75rem;
		padding: 0.5rem 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-video-player__at {
		flex: none;
		height: 1.5rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.rt-video-player__chapter[aria-current='true'] {
		background: var(--rt-wash);
		font-weight: 600;
	}
	.rt-video-player__chapter[aria-current='true'] .rt-video-player__at {
		background: var(--rt-paper);
	}
</style>

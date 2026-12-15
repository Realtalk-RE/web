<script>
	import Icon from '../Icon/Icon.svelte';
	import Pager from '../Pager/Pager.svelte';
	import SectionHead from '../SectionHead/SectionHead.svelte';
	/**
	 * RealTalk VideoRail — canvas N1 "Today’s videos", the news home's right-rail carousel. A
	 * SectionHead with See all, one video at a time (16:9 Squircle 24 thumbnail, a frosted 44px
	 * play button and the length on a dark chip, the title in 600 under it), then dots (the
	 * current one a 24px Ink bar) and a rail Pager. Previous / Next wrap around.
	 *
	 * videos: [{ image, imageAlt, title, duration, href }]
	 */
	let { title = 'Today’s videos', href = '#', videos = [] } = $props();

	let current = $state(0);
	const video = $derived(videos[current]);

	function step(by) {
		current = (current + by + videos.length) % videos.length;
	}
</script>

<section class="rt-video-rail" aria-label={title}>
	<SectionHead {title} {href} />
	{#if video}
		<a class="rt-video-rail__slide" href={video.href ?? '#'}>
			<span class="rt-video-rail__frame">
				<img src={video.image} alt={video.imageAlt ?? ''} />
				<!-- Drawn in light Ink over the photo in both modes. -->
				<span class="rt-video-rail__over" data-theme="light">
					<span class="rt-video-rail__play"><Icon name="play" size={18} /></span>
					<span class="rt-video-rail__len">{video.duration}</span>
				</span>
			</span>
			<b class="rt-video-rail__title">{video.title}</b>
		</a>
	{/if}
	<div class="rt-video-rail__foot">
		<div class="rt-video-rail__dots" role="tablist" aria-label="Videos">
			{#each videos as v, i (v.title)}
				<button
					type="button"
					role="tab"
					class="rt-video-rail__dot"
					aria-selected={i === current}
					aria-label="Video {i + 1}"
					onclick={() => (current = i)}
				></button>
			{/each}
		</div>
		<Pager
			tone="rail"
			prevLabel="Previous video"
			nextLabel="Next video"
			onprev={() => step(-1)}
			onnext={() => step(1)}
		/>
	</div>
</section>

<style>
	.rt-video-rail {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-video-rail__slide {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-video-rail__slide:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-video-rail__frame {
		position: relative;
		display: block;
	}

	.rt-video-rail__frame img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-video-rail__over {
		position: absolute;
		left: 0.875rem;
		bottom: 0.875rem;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--rt-on-cta);
		font-weight: 600;
	}

	.rt-video-rail__play {
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		background: color-mix(in srgb, var(--rt-on-cta) 85%, transparent);
		backdrop-filter: blur(10px);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-video-rail__len {
		height: 1.625rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 62%, transparent);
		line-height: var(--rt-title-line);
	}

	.rt-video-rail__title {
		padding: var(--rt-space-4) var(--rt-space-3) var(--rt-space-3);
		font-weight: 600;
	}

	.rt-video-rail__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.rt-video-rail__dots {
		display: flex;
		gap: var(--rt-space-2);
	}

	.rt-video-rail__dot {
		width: 0.5rem;
		height: 0.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		cursor: pointer;
		transition: width var(--rt-motion-press) ease-out;
	}

	.rt-video-rail__dot[aria-selected='true'] {
		width: 1.5rem;
		background: var(--rt-ink);
	}

	.rt-video-rail__dot:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 767px) {
		.rt-video-rail__frame img {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>

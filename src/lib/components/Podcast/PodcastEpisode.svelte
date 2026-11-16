<script>
	/**
	 * RealTalk PodcastEpisode — canvas artboard N6 "Podcasts", the new episode on top. A
	 * Squircle 24 outlined in Line: the kicker in Blue Text 600, the show in Title, what the
	 * episode is about in Ink 2, the show's cover on the right; then a 44px Ink play button,
	 * length · date, and a download button.
	 */
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import PodcastCover from './PodcastCover.svelte';

	let {
		kicker = 'New episode',
		show = '',
		summary = '',
		length = '',
		date = '',
		tone = 'blue',
		icon = 'growth',
		playing = false,
		onplay,
		ondownload
	} = $props();
</script>

<article class="rt-podcast-episode">
	<div class="rt-podcast-episode__top">
		<span class="rt-podcast-episode__words">
			<span class="rt-podcast-episode__kicker">{kicker}</span>
			<b>{show}</b>
			{#if summary}<span class="rt-podcast-episode__summary">{summary}</span>{/if}
		</span>
		<PodcastCover {tone} {icon} size="thumb" />
	</div>
	<div class="rt-podcast-episode__bar">
		<Button
			variant="secondary"
			size="compact"
			shape="circle"
			aria-label={playing ? `Pause ${show}` : `Play ${show}`}
			onclick={onplay}
		>
			<Icon name={playing ? 'pause' : 'play'} size={18} />
		</Button>
		<span class="rt-podcast-episode__when">{[length, date].filter(Boolean).join(' · ')}</span>
		<Button
			variant="ghost"
			size="compact"
			shape="circle"
			aria-label="Download {show}"
			onclick={ondownload}
		>
			<Icon name="download-circle" size={22} stroke={1.75} />
		</Button>
	</div>
</article>

<style>
	.rt-podcast-episode {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
		padding: 1.25rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-podcast-episode__top {
		display: flex;
		gap: 0.875rem;
	}
	.rt-podcast-episode__words {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-podcast-episode__kicker {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.rt-podcast-episode__words b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-podcast-episode__summary,
	.rt-podcast-episode__when {
		color: var(--rt-ink-2);
	}

	.rt-podcast-episode__bar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-podcast-episode__when {
		flex: 1;
	}
</style>

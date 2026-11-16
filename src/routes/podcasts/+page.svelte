<script>
	/**
	 * Podcasts — canvas artboard N6 "Podcasts": the newest episode on top (PodcastEpisode),
	 * then the shows, two-up (PodcastShow). Shows and the newest episode come from
	 * /api/v1/podcasts (each show's RSS feed); play streams the episode's audio file.
	 */
	import PageSheet from '#lib/PageSheet.svelte';
	import PodcastEpisode from '#lib/components/Podcast/PodcastEpisode.svelte';
	import PodcastShow from '#lib/components/Podcast/PodcastShow.svelte';
	import VideoRail from '#lib/components/VideoRail/VideoRail.svelte';
	import { listShows, latestEpisode } from '#lib/podcasts/data.js';
	import { listVideos } from '#lib/videos/data.js';

	let shows = $state([]);
	let episode = $state(null);
	let playing = $state(false);
	let audio = $state();

	// The episode's own audio file; the button's state follows the player, so it also
	// resets when the episode ends.
	function togglePlay() {
		if (!audio || !episode?.audioUrl) return;
		if (audio.paused) audio.play().catch(() => (playing = false));
		else audio.pause();
	}

	function download() {
		if (episode?.audioUrl) window.open(episode.audioUrl, '_blank', 'noopener');
	}
	// Past recordings (there's no separate Videos section any more — they live here).
	let recorded = $state([]);

	$effect(() => {
		listShows().then((loaded) => (shows = loaded));
		latestEpisode().then((loaded) => (episode = loaded));
		listVideos().then((loaded) => (recorded = loaded));
	});
</script>

<svelte:head><title>Podcasts · RealTalk</title></svelte:head>

<PageSheet title="Podcasts">
	{#if episode}
		<PodcastEpisode {...episode} {playing} onplay={togglePlay} ondownload={download} />
		<audio
			bind:this={audio}
			src={episode.audioUrl}
			preload="none"
			onplay={() => (playing = true)}
			onpause={() => (playing = false)}
			onended={() => (playing = false)}
		></audio>
	{/if}
	{#if shows.length}
		<h2 class="podcasts__head">Daily and weekly</h2>
		<div class="podcasts__shows">
			{#each shows as show (show.id)}
				<PodcastShow {...show} href="/podcasts#{show.id}" />
			{/each}
		</div>
	{/if}
	{#if recorded.length}
		<div class="podcasts__recorded">
			<VideoRail title="Recorded episodes" href="/podcasts" videos={recorded} />
		</div>
	{/if}
</PageSheet>

<style>
	.podcasts__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.podcasts__shows {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem 1rem;
	}
	.podcasts__recorded {
		max-width: 24rem;
	}
	@media (min-width: 768px) {
		.podcasts__shows {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>

<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import MediaPanel from '#lib/podcasts/MediaPanel.svelte';
	import PodcastsPanel from '#lib/podcasts/PodcastsPanel.svelte';
</script>

<PageSheet>
	<PodcastsPanel />
	<div class="social" id="social">
		<MediaPanel tab="social" />
	</div>
</PageSheet>

<style>
	.social {
		margin-top: var(--rt-space-7);
		padding-top: var(--rt-space-6);
		border-top: 1px solid var(--rt-line);
		scroll-margin-top: var(--rt-space-8);
	}
</style>

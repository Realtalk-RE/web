<script>
	let { videoId = '', title = '', autoplay = true } = $props();

	const EMBED_HOST = 'https://www.youtube-nocookie.com/embed/';

	const src = $derived(
		`${EMBED_HOST}${encodeURIComponent(videoId)}?${new URLSearchParams({
			autoplay: autoplay ? '1' : '0',
			rel: '0',
			playsinline: '1',
			iv_load_policy: '3',
			modestbranding: '1',
			color: 'white'
		})}`
	);
</script>

<div class="rt-video-embed" data-theme="light">
	{#if videoId}
		<iframe
			{src}
			title={title || 'Video'}
			loading="lazy"
			allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
			allowfullscreen
			referrerpolicy="strict-origin-when-cross-origin"
		></iframe>
	{/if}
</div>

<style>
	.rt-video-embed {
		position: relative;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-video-embed iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}
</style>

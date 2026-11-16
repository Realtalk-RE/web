<script>
	/**
	 * RealTalk PodcastShow — canvas artboard N6 "Podcasts · Daily and weekly". A show in a
	 * two-up grid: its cover, the name in Body 600, and one line on what it is in meta Ink 2.
	 * The whole tile is one link.
	 */
	import PodcastCover from './PodcastCover.svelte';

	let { href = '#', name = '', note = '', tone = 'blue', icon = 'growth' } = $props();
</script>

<a class="rt-podcast-show" {href}>
	<PodcastCover {tone} {icon} />
	<b>{name}</b>
	{#if note}<span>{note}</span>{/if}
</a>

<style>
	.rt-podcast-show {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-podcast-show:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-podcast-show b {
		font-weight: 600;
	}
	.rt-podcast-show span {
		margin-top: -0.375rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

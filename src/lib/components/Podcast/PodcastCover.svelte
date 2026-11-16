<script module>
	import { cities } from '../Tag/cities.js';

	/**
	 * Show colors (canvas N6). Blue is the brand; the others borrow the market inks from
	 * ../Tag/cities.js — the same documented carve-out from rule 05, so no new colors.
	 */
	export const podcastTones = {
		blue: 'var(--rt-blue)',
		teal: cities.DFW.ink,
		orange: cities.PHX.ink,
		purple: cities.LAS.ink
	};
</script>

<script>
	/**
	 * RealTalk PodcastCover — canvas artboard N6 "Podcasts". A show's square art: its line
	 * icon in white on the show color. size 'tile' fills a grid cell (Squircle 28, 64px icon)
	 * with the RealTalk mark on a Paper badge; size 'thumb' is the 88px art beside a new
	 * episode, raised in a 3px Paper frame.
	 */
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';

	let { tone = 'blue', icon = 'growth', size = 'tile' } = $props();
</script>

{#if size === 'thumb'}
	<span class="rt-podcast-cover__frame">
		<span
			class="rt-podcast-cover rt-podcast-cover--thumb"
			style:--rt-podcast-tone={podcastTones[tone]}
		>
			<Icon name={icon} size={40} stroke={1.75} />
		</span>
	</span>
{:else}
	<span
		class="rt-podcast-cover rt-podcast-cover--tile"
		style:--rt-podcast-tone={podcastTones[tone]}
	>
		<Icon name={icon} size={64} stroke={1.5} />
		<span class="rt-podcast-cover__badge"><Logo kind="mark" size={18} /></span>
	</span>
{/if}

<style>
	.rt-podcast-cover {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--rt-podcast-tone);
		color: var(--rt-on-cta);
		corner-shape: var(--rt-corner-shape);
	}

	/* Squircle 28 = Squircle 24 + 4px. */
	.rt-podcast-cover--tile {
		aspect-ratio: 1;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
	}
	.rt-podcast-cover__badge {
		position: absolute;
		top: 0.625rem;
		right: 0.625rem;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
	}

	/* A 22px frame 3px around a 19px cover (nested radius: outer − inset). */
	.rt-podcast-cover__frame {
		flex: none;
		align-self: flex-start;
		padding: 3px;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.125rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-podcast-cover--thumb {
		width: 5.5rem;
		height: 5.5rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.125rem - 3px);
	}
</style>

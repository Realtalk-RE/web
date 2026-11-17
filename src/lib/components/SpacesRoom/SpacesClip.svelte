<script>
	/**
	 * RealTalk SpacesClip — a 30-second clip from a live room, canvas artboard N7. Made to be
	 * shared, so it's the same dark card in both modes: the speaker and the clip length, their
	 * words in Title (24 / 30 in the clip sheet, as drawn), the waveform, and the room with a
	 * "Listen live" button. size 'sheet' is the preview while making a clip; 'post' sits in a
	 * post.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';

	let {
		speaker = '',
		speakerSrc = '',
		length = '',
		quote = '',
		room = '',
		actionLabel = 'Listen live',
		size = 'post', // 'post' | 'sheet'
		onaction
	} = $props();

	/** The canvas's waveform: 40 rounded bars, 7.5 apart, heights from two sine waves. */
	const bars = Array.from({ length: 40 }, (_, i) => {
		const h = 6 + Math.round(Math.abs(Math.sin(i * 1.7) * 14 + Math.sin(i * 0.6) * 6));
		return { x: i * 7.5, y: (28 - h) / 2, h };
	});
</script>

<figure class="rt-spaces-clip rt-spaces-clip--{size}">
	<figcaption class="rt-spaces-clip__who">
		<Avatar src={speakerSrc} seed={speaker} alt="" size={22} />
		<span>@{speaker}</span>
		{#if length}<span class="rt-spaces-clip__length">{length}</span>{/if}
	</figcaption>
	<blockquote class="rt-spaces-clip__quote">{quote}</blockquote>
	<svg
		class="rt-spaces-clip__wave"
		viewBox="0 0 300 28"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		{#each bars as bar, i (i)}<rect x={bar.x} y={bar.y} width="3" height={bar.h} rx="1.5" />{/each}
	</svg>
	<div class="rt-spaces-clip__room">
		<span>{room}</span>
		<Button variant="inverse" size="small" onclick={onaction}>{actionLabel}</Button>
	</div>
</figure>

<style>
	/* The share card's navy (canvas N7) is fixed in both modes — a clip is shared as an image
	   and never re-themes. Everything on it is on-cta white at canvas opacities. */
	.rt-spaces-clip {
		--rt-spaces-clip-ground: #10284a;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
		padding: 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-spaces-clip-ground);
		color: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.rt-spaces-clip__who {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-spaces-clip__who span:first-of-type {
		flex: 1;
	}
	.rt-spaces-clip__length {
		height: 1.375rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-on-cta) 14%, transparent);
		line-height: 1.375rem;
	}

	.rt-spaces-clip__quote {
		margin: 0;
		font-weight: 600;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-spaces-clip--sheet .rt-spaces-clip__quote {
		font-size: 1.5rem;
		line-height: 1.875rem;
		letter-spacing: -0.02em;
	}

	.rt-spaces-clip__wave {
		width: 100%;
		height: 1.75rem;
		fill: color-mix(in srgb, var(--rt-on-cta) 85%, transparent);
	}

	/* 20px corners inside the 28px card: Squircle 24 − 4px. */
	.rt-spaces-clip__room {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		padding: 0.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-on-cta) 10%, transparent);
	}
	.rt-spaces-clip__room > span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
</style>

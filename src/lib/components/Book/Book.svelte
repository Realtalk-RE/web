<script>
	let {
		title = '',
		author = '',
		cover = '',
		width = 9,
		tilt = -28,
		height = '',
		ratio = 2 / 3,
		spine = '',
		ink = '',
		spineTitle = title
	} = $props();

	const HEIGHT_RATIO = 1.5;
	const DEPTH_RATIO = 0.16;
	const size = $derived(
		height
			? { w: `calc(${height} * ${ratio})`, h: height, d: `calc(${height} * var(--rt-book-depth, 0.17))` }
			: { w: `${width}rem`, h: `${width * HEIGHT_RATIO}rem`, d: `${width * DEPTH_RATIO}rem` }
	);
</script>

<div
	class="rt-book"
	class:rt-book--shelved={spine}
	style:--rt-book-w={size.w}
	style:--rt-book-h={size.h}
	style:--rt-book-d={size.d}
	style:--rt-book-spine={spine || null}
	style:--rt-book-ink={ink || null}
	style:--rt-book-tilt="{tilt}deg"
	role="img"
	aria-label={author ? `${title} by ${author}` : title}
>
	<div class="rt-book__body">
		<div class="rt-book__front">
			{#if cover}
				<img class="rt-book__art" src={cover} alt="" />
			{:else}
				<span class="rt-book__title">{title}</span>
				<span class="rt-book__author">{author}</span>
			{/if}
			<span class="rt-book__hinge"></span>
			<span class="rt-book__gloss"></span>
			{#if spine}<span class="rt-book__shade"></span>{/if}
		</div>
		<div class="rt-book__spine">
			{#if spine}
				<span class="rt-book__spine-title">{spineTitle}</span>
				<span class="rt-book__spine-author">{author}</span>
			{/if}
		</div>
		<div class="rt-book__pages"></div>
		<div class="rt-book__back"></div>
	</div>
	<span class="rt-book__shadow"></span>
</div>

<style>
	.rt-book {
		position: relative;
		width: var(--rt-book-w);
		height: var(--rt-book-h);
		perspective: 70rem;
		flex-shrink: 0;
	}
	.rt-book__body {
		position: relative;
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
		transform: rotateY(var(--rt-book-tilt)) rotateX(4deg);
		transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
	}
	@media (hover: hover) {
		.rt-book:not(.rt-book--shelved):hover .rt-book__body {
			transform: rotateY(-8deg) rotateX(2deg);
		}
	}
	.rt-book__front,
	.rt-book__back,
	.rt-book__spine,
	.rt-book__pages {
		position: absolute;
		box-sizing: border-box;
	}
	.rt-book__front {
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 1rem var(--rt-space-4) var(--rt-space-4) var(--rt-space-5);
		background: linear-gradient(155deg, #1f6fe0 0%, #0a3f94 100%);
		color: #ffffff;
		border-radius: 0.125rem 0.375rem 0.375rem 0.125rem;
		transform: translateZ(calc(var(--rt-book-d) / 2));
		overflow: hidden;
	}
	.rt-book__art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-book__title {
		font-family: var(--rt-font-family);
		font-size: var(--rt-title-size);
		line-height: 1.05;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-transform: uppercase;
	}
	.rt-book__author {
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		opacity: 0.85;
	}
	.rt-book__hinge {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0.5rem;
		width: 0.375rem;
		background: linear-gradient(to right, rgba(0, 0, 0, 0.28), rgba(255, 255, 255, 0.12), transparent);
	}
	.rt-book__gloss {
		position: absolute;
		inset: 0;
		background: linear-gradient(115deg, rgba(255, 255, 255, 0.22), transparent 38%);
		pointer-events: none;
	}
	.rt-book__spine {
		top: 0;
		width: var(--rt-book-d);
		height: 100%;
		background: linear-gradient(to bottom, #0d4aa8, #072c68);
		left: calc(var(--rt-book-d) / -2);
		transform: rotateY(-90deg);
	}
	.rt-book__pages {
		top: 0.25rem;
		width: var(--rt-book-d);
		height: calc(100% - 0.5rem);
		background: repeating-linear-gradient(to right, #f4f1ea 0 2px, #d9d4c7 2px 3px);
		left: calc(var(--rt-book-w) - var(--rt-book-d) / 2);
		transform: rotateY(90deg);
	}
	.rt-book__back {
		inset: 0;
		background: #072c68;
		border-radius: 0.375rem 0.125rem 0.125rem 0.375rem;
		transform: translateZ(calc(var(--rt-book-d) / -2));
	}
	.rt-book__shadow {
		position: absolute;
		left: 8%;
		right: -6%;
		bottom: -1.25rem;
		height: 1.5rem;
		background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55), transparent 70%);
		filter: blur(6px);
		transform: translateZ(-1px);
		pointer-events: none;
	}
	.rt-book--shelved {
		perspective: none;
		transform-style: preserve-3d;
	}
	.rt-book--shelved .rt-book__body {
		transform: translateX(var(--rt-book-pull, 0rem)) rotateX(var(--rt-book-lean, 0deg))
			rotateY(var(--rt-book-turn, 0deg));
	}
	.rt-book--shelved .rt-book__front {
		background: var(--rt-book-spine);
		color: var(--rt-book-ink);
	}
	.rt-book--shelved .rt-book__author {
		line-height: var(--rt-meta-line);
	}
	.rt-book__shade {
		position: absolute;
		inset: 0;
		background: black;
		opacity: var(--rt-book-shade, 0);
	}
	.rt-book--shelved .rt-book__back {
		background: color-mix(in srgb, black 45%, var(--rt-book-spine));
		border-radius: 0;
	}
	.rt-book--shelved .rt-book__spine {
		display: flex;
		align-items: center;
		gap: var(--rt-space-6);
		padding: var(--rt-space-5) 0;
		writing-mode: vertical-rl;
		background:
			repeating-linear-gradient(to right, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 3px),
			repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 0 1px, transparent 1px 3px),
			linear-gradient(to right, rgba(0, 0, 0, 0.16), transparent 14%, transparent 88%, rgba(0, 0, 0, 0.12)),
			var(--rt-book-spine);
		color: var(--rt-book-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-book-spine-size, var(--rt-meta-size));
		line-height: var(--rt-meta-line);
	}
	.rt-book__spine-title {
		font-weight: 600;
		white-space: nowrap;
	}
	.rt-book__spine-author {
		display: var(--rt-book-spine-author, inline);
		order: -1;
		font-size: var(--rt-meta-size);
		white-space: nowrap;
		opacity: 0.85;
	}
	.rt-book--shelved .rt-book__shadow {
		display: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-book__body {
			transition: none;
		}
	}
</style>

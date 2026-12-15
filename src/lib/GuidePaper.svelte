<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	let { guide } = $props();

	const cover = $derived(
		guide.file ? `/guides/covers/${guide.file.replace(/\.pdf$/, '')}.jpg` : ''
	);
</script>

<div class="paper" aria-hidden="true">
	<div class="paper__book">
		<span class="paper__sheet paper__sheet--3"></span>
		<span class="paper__sheet paper__sheet--2"></span>
		<span class="paper__sheet paper__sheet--1"></span>
		<div class="paper__cover">
			{#if cover}
				<img class="paper__image" src={cover} alt="" loading="lazy" decoding="async" />
			{:else}
				<span class="paper__blank"><Icon name="book" size={32} /></span>
			{/if}
			<span class="paper__spine"></span>
			<span class="paper__sheen"></span>
		</div>
	</div>
</div>

<style>
	.paper {
		width: 100%;
		perspective: 60rem;
		padding-block: var(--rt-space-2);
	}
	.paper__book {
		position: relative;
		width: 100%;
		aspect-ratio: 648 / 468;
		transform-style: preserve-3d;
		transform: rotateY(-24deg) rotateX(6deg);
		transform-origin: 50% 50%;
		transition: transform var(--rt-motion-slow) var(--rt-motion-ease);
	}
	:global(.guide-card:hover) .paper__book,
	:global(.guide-card:focus-within) .paper__book {
		transform: rotateY(-8deg) rotateX(2deg) translateY(-0.25rem);
	}
	.paper__cover,
	.paper__sheet {
		position: absolute;
		inset: 0;
		border-radius: var(--rt-space-1);
		background: var(--rt-wash);
	}
	.paper__cover {
		overflow: hidden;
		box-shadow: var(--rt-shadow-lift);
		transform: translateZ(0.5rem);
	}
	.paper__sheet {
		box-shadow: 0 0 0 1px var(--rt-line);
	}
	.paper__sheet--1 {
		transform: translateZ(0.3rem) translateX(0.2rem);
	}
	.paper__sheet--2 {
		transform: translateZ(0.1rem) translateX(0.4rem);
	}
	.paper__sheet--3 {
		transform: translateZ(-0.1rem) translateX(0.6rem);
		box-shadow: var(--rt-shadow-raise);
	}
	.paper__image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.paper__blank {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		color: var(--rt-blue-text);
	}
	.paper__spine {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: 8%;
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--rt-ink) 22%, transparent),
			transparent
		);
	}
	.paper__sheen {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			115deg,
			color-mix(in srgb, var(--rt-ink) 0%, transparent) 40%,
			color-mix(in srgb, var(--rt-ink) 10%, transparent) 100%
		);
		pointer-events: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.paper__book {
			transition: none;
		}
	}
</style>

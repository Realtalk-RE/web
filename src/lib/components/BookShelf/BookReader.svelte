<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { book, pages = [], onclose } = $props();

	let turned = $state(0);
	let bar = $state();

	const leaves = $derived(pages.length);

	const turn = (by) => (turned = Math.min(leaves, Math.max(0, turned + by)));

	$effect(() => bar?.querySelector('[data-next]')?.focus({ preventScroll: true }));

	function key(event) {
		if (event.key === 'Escape') onclose?.();
		else if (event.key === 'ArrowRight') turn(1);
		else if (event.key === 'ArrowLeft') turn(-1);
		else return;
		event.preventDefault();
	}
</script>

<svelte:window onkeydown={key} />

<section
	class="rt-book-reader"
	class:rt-book-reader--open={turned > 0}
	aria-label="Inside {book.name}"
	style:--scene="url('{book.scene}')"
	style:--cover-color={book.spine}
	style:--cover-ink={book.ink}
	style:--ratio={book.ratio ?? 2 / 3}
>
	<div class="rt-book-reader__scene"></div>
	<div class="rt-book-reader__space">
		<div class="rt-book-reader__book" data-theme="light">
			<div class="rt-book-reader__block-back"></div>
			<div class="rt-book-reader__block-side"></div>
			<div class="rt-book-reader__block-foot"></div>
			<div class="rt-book-reader__spine"><span>{book.name}</span></div>
			{#each [null, ...pages] as page, index (index)}
				<div
					class="rt-book-reader__leaf"
					class:rt-book-reader__leaf--cover={index === 0}
					class:rt-book-reader__leaf--turned={index < turned}
					style:--rise="{index < turned ? index + 1 : leaves + 1 - index}px"
					inert={index !== turned}
				>
					<div class="rt-book-reader__face">
						{#if page}
							<h3>{page.title}</h3>
							{#if page.text}<p>{page.text}</p>{/if}
							{#each page.points ?? [] as point (point)}<p>{point}</p>{/each}
							{#if page.fine}<p class="rt-book-reader__fine">{page.fine}</p>{/if}
							<footer><span>Summary</span><span>{index}</span></footer>
						{:else if book.cover}
							<img src={book.cover} alt="" />
						{:else}
							<span class="rt-book-reader__name">{book.name}</span>
							<span class="rt-book-reader__author">{book.author}</span>
						{/if}
					</div>
					<div class="rt-book-reader__face rt-book-reader__face--back"></div>
				</div>
			{/each}
			<button
				type="button"
				class="rt-book-reader__tap rt-book-reader__tap--next"
				tabindex="-1"
				aria-hidden="true"
				disabled={turned === leaves}
				onclick={() => turn(1)}
			></button>
			<button
				type="button"
				class="rt-book-reader__tap rt-book-reader__tap--back"
				tabindex="-1"
				aria-hidden="true"
				disabled={turned === 0}
				onclick={() => turn(-1)}
			></button>
		</div>
	</div>
	<div class="rt-book-reader__bar" bind:this={bar}>
		<Button
			variant="tertiary"
			size="compact"
			aria-label="Previous page"
			disabled={turned === 0}
			onclick={() => turn(-1)}><Icon name="arrow-left" size={18} /></Button
		>
		<span class="rt-book-reader__count" aria-live="polite"
			>{turned ? `${turned} of ${leaves}` : 'Cover'}</span
		>
		<Button
			variant="tertiary"
			size="compact"
			aria-label="Next page"
			data-next
			aria-disabled={turned === leaves}
			onclick={() => turn(1)}><Icon name="arrow-right" size={18} /></Button
		>
		<Button variant="tertiary" size="compact" aria-label="Close the book" onclick={onclose}
			><Icon name="x" size={18} /></Button
		>
	</div>
</section>

<style>
	.rt-book-reader {
		--page-h: calc(var(--rt-book-shelf-h) * 1.08);
		--page-w: calc(var(--page-h) * var(--ratio));
		--thick: calc(var(--page-h) * 0.14);
		position: absolute;
		inset: 0;
		overflow: hidden;
		animation: rt-book-reader-in var(--rt-motion-slow) var(--rt-motion-ease-out);
	}
	.rt-book-reader__scene {
		position: absolute;
		inset: 0;
		background: var(--scene) 58% 40% / cover;
		filter: saturate(0.85) brightness(0.95);
	}
	.rt-book-reader__space {
		position: absolute;
		inset: 0;
		perspective: calc(var(--rt-book-shelf-h) * 3.4);
	}
	.rt-book-reader__book {
		--paper: color-mix(
			in srgb,
			color-mix(in srgb, var(--rt-paper) 68%, var(--rt-gold-1)) 92%,
			var(--rt-ink)
		);
		--edge: color-mix(in srgb, var(--paper) 82%, var(--rt-ink));
		--gutter: color-mix(in srgb, var(--rt-gold-5) 28%, transparent);
		position: absolute;
		top: 44%;
		left: 50%;
		width: var(--page-w);
		height: var(--page-h);
		transform-style: preserve-3d;
		transform: translate(-50%, -50%) scale(0.84) rotateX(26deg) rotateY(30deg) rotateZ(-6deg);
		transition: transform calc(var(--rt-motion-slow) * 2) var(--rt-motion-ease-out);
	}
	.rt-book-reader--open .rt-book-reader__book {
		transform: translate(-50%, -50%) scale(0.9) rotateX(20deg);
	}
	.rt-book-reader__leaf,
	.rt-book-reader__face,
	.rt-book-reader__block-back {
		position: absolute;
		inset: 0;
	}
	.rt-book-reader__leaf {
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		transform: translateZ(var(--rise)) rotateY(0deg);
		transition: transform calc(var(--rt-motion-slow) * 2) var(--rt-motion-ease-out);
	}
	.rt-book-reader__leaf:not(.rt-book-reader__leaf--cover) {
		inset: 1.5% 2% 1.5% 0;
	}
	.rt-book-reader__leaf--turned {
		transform: translateZ(var(--rise)) rotateY(-180deg);
	}
	.rt-book-reader__face {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-5) var(--rt-space-4) var(--rt-space-4) var(--rt-space-5);
		background:
			linear-gradient(to right, var(--gutter), transparent 12%),
			var(--paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		backface-visibility: hidden;
	}
	.rt-book-reader__face--back {
		background:
			linear-gradient(to left, var(--gutter), transparent 12%),
			var(--paper);
		transform: rotateY(180deg);
	}
	.rt-book-reader__leaf--cover .rt-book-reader__face {
		justify-content: space-between;
		background: var(--cover-color);
		color: var(--cover-ink);
	}
	.rt-book-reader__face img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-book-reader__face h3 {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-book-reader__face p {
		margin: 0;
	}
	.rt-book-reader__fine {
		font-style: italic;
		opacity: 0.75;
	}
	.rt-book-reader__face footer {
		display: flex;
		justify-content: space-between;
		margin-top: auto;
	}
	.rt-book-reader__name {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-book-reader__author {
		font-size: var(--rt-title-size);
	}
	.rt-book-reader__block-back {
		background: var(--cover-color);
		box-shadow: var(--rt-shadow-lift);
		transform: translateZ(calc(var(--thick) * -1));
	}
	.rt-book-reader__block-side {
		position: absolute;
		top: 1.5%;
		left: 98%;
		width: var(--thick);
		height: 97%;
		background: repeating-linear-gradient(to right, var(--paper) 0 2px, var(--edge) 2px 3px);
		transform-origin: 0 50%;
		transform: rotateY(90deg);
	}
	.rt-book-reader__block-foot {
		position: absolute;
		top: 98.5%;
		left: 0;
		width: 98%;
		height: var(--thick);
		background: repeating-linear-gradient(to bottom, var(--paper) 0 2px, var(--edge) 2px 3px);
		transform-origin: 50% 0;
		transform: rotateX(-90deg);
	}
	.rt-book-reader__spine {
		position: absolute;
		top: 0;
		right: 100%;
		display: flex;
		align-items: center;
		width: var(--thick);
		height: 100%;
		box-sizing: border-box;
		padding: var(--rt-space-5) 0;
		writing-mode: vertical-rl;
		background: color-mix(in srgb, black 20%, var(--cover-color));
		color: var(--cover-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		line-height: var(--rt-meta-line);
		white-space: nowrap;
		overflow: hidden;
		transform-origin: 100% 50%;
		transform: rotateY(-90deg);
	}
	.rt-book-reader__tap {
		position: absolute;
		top: 0;
		width: 100%;
		height: 100%;
		border: 0;
		background: none;
		cursor: pointer;
		transform: translateZ(1.5rem);
	}
	.rt-book-reader__tap:disabled {
		pointer-events: none;
	}
	.rt-book-reader__tap--next {
		left: 0;
	}
	.rt-book-reader__tap--back {
		right: 100%;
	}
	.rt-book-reader__bar {
		position: absolute;
		bottom: 0;
		left: 50%;
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-well) var(--rt-radius-well) 0 0;
		background: var(--rt-paper);
		translate: -50% 0;
	}
	.rt-book-reader__count {
		min-width: 4rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		text-align: center;
		color: var(--rt-ink);
	}
	@keyframes rt-book-reader-in {
		from {
			opacity: 0;
		}
	}
	@media (min-width: 768px) {
		.rt-book-reader--open .rt-book-reader__book {
			transform: translate(0, -50%) scale(0.92) rotateX(24deg);
		}
		.rt-book-reader__face {
			gap: var(--rt-space-3);
			padding: var(--rt-space-6) var(--rt-space-5) var(--rt-space-5) var(--rt-space-6);
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-book-reader,
		.rt-book-reader__book,
		.rt-book-reader__leaf {
			animation: none;
			transition: none;
		}
	}
</style>

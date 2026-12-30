<script>
	import Button from '#lib/components/Button/Button.svelte';

	let { onstart } = $props();

	let lean = $state({ x: 0, y: 0 });

	function follow(event) {
		if (event.pointerType === 'touch') return;
		const box = event.currentTarget.getBoundingClientRect();
		lean = {
			x: ((event.clientX - box.left) / box.width) * 2 - 1,
			y: ((event.clientY - box.top) / box.height) * 2 - 1
		};
	}

	const settle = () => (lean = { x: 0, y: 0 });
</script>

<div
	class="deal-promo"
	role="presentation"
	style:--lean-x={lean.x}
	style:--lean-y={lean.y}
	onpointermove={follow}
	onpointerleave={settle}
>
	{#each ['calculator', 'coins'] as layer (layer)}
		<img
			class="deal-promo__art deal-promo__art--{layer}"
			src="/promo/deal-{layer}.webp"
			width="800"
			height="800"
			alt=""
			loading="lazy"
		/>
	{/each}
	<div class="deal-promo__front">
		<h2 class="deal-promo__title">Have a deal? See which way it works.</h2>
		<p class="deal-promo__text">
			Describe it in your own words. We’ll check it as a rental, by the room, a BRRRR and a flip.
		</p>
		<div class="deal-promo__action">
			<Button variant="outline" size="large" onclick={onstart}>Check my deal</Button>
		</div>
	</div>
</div>

<style>
	.deal-promo {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: flex-end;
		box-sizing: border-box;
		min-height: 28rem;
		overflow: hidden;
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: linear-gradient(var(--rt-map-ramp-3), var(--rt-cta) 60%);
		color: var(--rt-on-cta);
		font-family: var(--rt-font-family);
	}
	.deal-promo__art {
		position: absolute;
		z-index: -1;
		top: 0;
		left: 50%;
		width: 19rem;
		height: auto;
		translate: -50% 0;
	}
	.deal-promo__front {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		box-sizing: border-box;
		width: 100%;
		padding: var(--rt-space-8) var(--rt-space-4) var(--rt-space-4);
		background: linear-gradient(transparent, var(--rt-cta) 4.5rem);
	}
	.deal-promo__title,
	.deal-promo__text {
		margin: 0;
	}
	.deal-promo__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.deal-promo__text {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.deal-promo__action {
		display: grid;
		padding-top: var(--rt-space-3);
	}
	.deal-promo__action :global(.rt-button) {
		background: var(--rt-on-cta);
		color: var(--rt-cta);
		position: static;
	}
	.deal-promo__action :global(.rt-button:active:not(:disabled)) {
		transform: none;
	}
	.deal-promo__action :global(.rt-button::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.deal-promo__action :global(.rt-button:focus-visible) {
		outline-color: var(--rt-on-cta);
	}

	@media (prefers-reduced-motion: no-preference) {
		.deal-promo__art {
			transition:
				transform var(--rt-motion-slow) var(--rt-motion-ease-out),
				translate var(--rt-motion-slow) var(--rt-motion-ease-out);
		}
		.deal-promo:is(:hover, :has(:global(.rt-button:focus-visible))) {
			.deal-promo__art--calculator {
				transform: perspective(40rem) rotateX(calc(var(--lean-y) * -14deg))
					rotateY(calc(var(--lean-x) * 18deg)) rotate(-4deg) scale(1.08);
			}
			.deal-promo__art--coins {
				translate: calc(-50% + var(--lean-x) * 0.75rem) calc(var(--lean-y) * 0.5rem - 0.5rem);
				transform: scale(1.12);
			}
		}
	}
</style>

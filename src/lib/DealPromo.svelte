<script>
	import Button from '#lib/components/Button/Button.svelte';

	let { onstart } = $props();
</script>

<div class="deal-promo">
	<img
		class="deal-promo__art"
		src="/promo/deal-calculator.webp"
		width="900"
		height="900"
		alt=""
		loading="lazy"
	/>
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
		top: -1rem;
		left: 50%;
		width: 23rem;
		height: auto;
		translate: -50% 0;
	}
	.deal-promo__front {
		position: relative;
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
	}
	.deal-promo__action :global(.rt-button:focus-visible) {
		outline-color: var(--rt-on-cta);
	}

	@media (prefers-reduced-motion: no-preference) {
		.deal-promo__art {
			transition:
				rotate var(--rt-motion-slow) var(--rt-motion-ease),
				scale var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.deal-promo:has(:global(.rt-button:is(:hover, :focus-visible))) .deal-promo__art {
			rotate: -5deg;
			scale: 1.05;
		}
	}
</style>

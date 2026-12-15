<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk MapPropertyPopup — the floating card a map pin opens: image, price (w/
	 * strikethrough), specs, Rent/Costs/Cash flow row, similar-homes thumbnails, View home
	 * CTA. Lives alongside MapComparison, not reused elsewhere.
	 */
	let {
		price,
		originalPrice,
		specs = '',
		rent,
		costs,
		cashFlow,
		similar = [], // [{ price }]
		onclose,
		onviewhome
	} = $props();

	let fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString()}` : n);
</script>

<div class="rt-map-popup">
	<button type="button" class="rt-map-popup__close" onclick={onclose} aria-label="Close"
		><Icon name="x" size={16} /></button
	>

	<div class="rt-map-popup__media">
		<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			<rect width="400" height="220" fill="var(--rt-screen)" />
			<circle cx="340" cy="40" r="22" fill="var(--rt-paper)" opacity="0.6" />
			<polygon points="60,150 200,70 340,150" fill="var(--rt-ink-2)" opacity="0.7" />
			<rect x="90" y="150" width="220" height="60" fill="var(--rt-paper)" />
		</svg>
	</div>

	<div class="rt-map-popup__body">
		<div class="rt-map-popup__price">
			<span class="rt-map-popup__price-current">{fmt(price)}</span>
			{#if originalPrice}
				<span class="rt-map-popup__price-original">{fmt(originalPrice)}</span>
			{/if}
		</div>
		<p class="rt-map-popup__specs">{specs}</p>

		<div class="rt-map-popup__stats">
			<div><span>Rent</span><strong>{fmt(rent)}</strong></div>
			<div><span>Costs</span><strong>{fmt(costs)}</strong></div>
			<div><span>Cash flow</span><strong>{fmt(cashFlow)}</strong></div>
		</div>

		{#if similar.length}
			<p class="rt-map-popup__similar-title">Similar homes</p>
			<div class="rt-map-popup__similar">
				{#each similar as home, i (i)}
					<div class="rt-map-popup__similar-item">
						<div class="rt-map-popup__similar-thumb"></div>
						<span>{fmt(home.price)}</span>
					</div>
				{/each}
			</div>
		{/if}

		<button type="button" class="rt-map-popup__cta" onclick={onviewhome}>View home</button>
	</div>
</div>

<style>
	.rt-map-popup {
		width: 18rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		overflow: hidden;
		position: relative;
	}

	.rt-map-popup__close {
		position: absolute;
		top: 0.75rem;
		right: 0.75rem;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		border: none;
		background: var(--rt-paper);
		color: var(--rt-ink);
		cursor: pointer;
		z-index: var(--rt-z-raised);
	}

	.rt-map-popup__media svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.rt-map-popup__body {
		padding: 1rem var(--rt-space-5) var(--rt-space-5);
	}

	.rt-map-popup__price {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}
	.rt-map-popup__price-current {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		color: var(--rt-ink);
	}
	.rt-map-popup__price-original {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		text-decoration: line-through;
	}

	.rt-map-popup__specs {
		margin: 0.125rem 0 0.75rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-map-popup__stats {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.75rem;
		font-family: var(--rt-font-family);
	}
	.rt-map-popup__stats div {
		display: flex;
		flex-direction: column;
	}
	.rt-map-popup__stats span {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.rt-map-popup__stats strong {
		font-size: var(--rt-body-size);
		color: var(--rt-ink);
	}

	.rt-map-popup__similar-title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.rt-map-popup__similar {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	.rt-map-popup__similar-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: var(--rt-meta-size);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-map-popup__similar-thumb {
		width: 4rem;
		height: 3rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	.rt-map-popup__cta {
		width: 100%;
		padding: var(--rt-space-4);
		border: none;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: 600;
		cursor: pointer;
	}
</style>

<script>
	import Icon from '../Icon/Icon.svelte';
	import Badge from '../Badge/Badge.svelte';
	/**
	 * RealTalk ListingDetail — the mobile listing screen: image carousel w/ page dots,
	 * back/favorite buttons, title/specs, a stat row, a posted-by row (reuses Avatar), a
	 * "Numbers checked" verification row, and a price + CTA footer.
	 *
	 * variant: 'mobile' (default — the standalone card above) | 'desktop' (fills the
	 *          floating homes panel on the desktop SearchMap: no card chrome of its own,
	 *          a shorter photo, a scrolling body and the price footer pinned at the bottom).
	 *          Same convention as SearchMap / PricingModal — the caller picks the variant.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';

	let {
		images = [],
		imageCount = images.length || 1,
		activeImageIndex = $bindable(0),
		isFavorite = $bindable(false),
		title = '',
		specs = '',
		stats = [], // [{ label, value }]
		postedByName = '',
		postedByMeta = '',
		postedByAvatarSrc = '',
		postedByVerified = false,
		verifiedLabel = 'Numbers checked',
		verifiedCaption = '',
		originalPrice,
		price,
		cutLabel = '',
		ctaLabel = 'Run my numbers',
		onback,
		oncta,
		extra,
		variant = 'mobile'
	} = $props();

	let strip = $state();

	function onStripScroll() {
		if (!strip?.clientWidth) return;
		activeImageIndex = Math.round(strip.scrollLeft / strip.clientWidth);
	}

	let fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString()}` : n);
</script>

<div class="rt-listing-detail rt-listing-detail--{variant}">
	<div class="rt-listing-detail__media">
		{#if images.length}
			<div class="rt-listing-detail__strip" bind:this={strip} onscroll={onStripScroll}>
				{#each images as src, index (src)}
					<img {src} alt={index === 0 ? title : `${title}, photo ${index + 1}`} referrerpolicy="no-referrer" />
				{/each}
			</div>
		{:else}
		<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			<rect width="400" height="260" fill="var(--rt-wash)" />
			<circle cx="340" cy="40" r="22" fill="var(--rt-paper)" opacity="0.6" />
			<polygon points="60,180 200,90 340,180" fill="var(--rt-ink-2)" opacity="0.7" />
			<rect x="90" y="180" width="220" height="70" fill="var(--rt-paper)" />
		</svg>
		{/if}

		<button type="button" class="rt-listing-detail__back" onclick={onback} aria-label="Back to homes"
			><Icon name="arrow-left" size={18} /></button
		>
		<button
			type="button"
			class="rt-listing-detail__favorite"
			class:rt-listing-detail__favorite--active={isFavorite}
			onclick={() => (isFavorite = !isFavorite)}
			aria-label="Favorite"
		>
			<Icon name="heart" size={20} />
		</button>

		{#if imageCount > 1}
			<span class="rt-listing-detail__page">{activeImageIndex + 1} / {imageCount}</span>
		{/if}
	</div>

	<div class="rt-listing-detail__body">
		<h1 class="rt-listing-detail__title">{title}</h1>
		<p class="rt-listing-detail__specs">{specs}</p>

		<div class="rt-listing-detail__stats">
			{#each stats as stat (stat.label)}
				<div class="rt-listing-detail__stat">
					<span class="rt-listing-detail__stat-value">{stat.value}</span>
					<span class="rt-listing-detail__stat-label">{stat.label}</span>
				</div>
			{/each}
		</div>

		{#if extra}
			<div class="rt-listing-detail__extra">{@render extra()}</div>
		{/if}

		<div class="rt-listing-detail__row">
			<Avatar src={postedByAvatarSrc} seed={postedByName} alt={postedByName} size={40} />
			<div class="rt-listing-detail__row-text">
				<span class="rt-listing-detail__row-title"
					>Posted by {postedByName}{#if postedByVerified}
						<Badge kind="realtalk" size={18} />{/if}</span
				>
				<span class="rt-listing-detail__row-meta">{postedByMeta}</span>
			</div>
		</div>

		<div class="rt-listing-detail__row">
			<span class="rt-listing-detail__verified-icon" aria-hidden="true"><Icon name="check" size={14} /></span>
			<div class="rt-listing-detail__row-text">
				<span class="rt-listing-detail__row-title">{verifiedLabel}</span>
				<span class="rt-listing-detail__row-meta">{verifiedCaption}</span>
			</div>
		</div>
	</div>

	<footer class="rt-listing-detail__footer">
		<div class="rt-listing-detail__price">
			{#if originalPrice}
				<span class="rt-listing-detail__price-original">{fmt(originalPrice)}</span>
			{/if}
			<span class="rt-listing-detail__price-current">{fmt(price)}</span>
			{#if cutLabel}<span class="rt-listing-detail__cut">{cutLabel}</span>{/if}
		</div>
		<Button variant="primary" onclick={oncta}>{ctaLabel}</Button>
	</footer>
</div>

<style>
	.rt-listing-detail {
		max-width: none;
		border-radius: 0;
		background: var(--rt-paper);
		overflow: hidden;
		font-family: var(--rt-font-family);
	}

	.rt-listing-detail__media {
		position: relative;
	}
	.rt-listing-detail__strip {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.rt-listing-detail__strip img {
		flex: 0 0 100%;
		width: 100%;
		aspect-ratio: 400 / 260;
		object-fit: cover;
		scroll-snap-align: start;
	}
	.rt-listing-detail--desktop .rt-listing-detail__strip img {
		height: 12rem;
		aspect-ratio: auto;
	}
	.rt-listing-detail__media svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.rt-listing-detail__back,
	.rt-listing-detail__favorite {
		position: absolute;
		top: 0.875rem;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		border: none;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-listing-detail__back {
		left: 0.875rem;
	}
	.rt-listing-detail__favorite {
		right: 0.875rem;
	}
	.rt-listing-detail__favorite--active {
		color: var(--rt-error);
	}

	.rt-listing-detail__page {
		position: absolute;
		bottom: 0.875rem;
		right: 0.875rem;
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: rgba(11, 18, 32, 0.6);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
	}

	.rt-listing-detail__body {
		padding: var(--rt-space-5);
	}

	.rt-listing-detail__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}

	.rt-listing-detail__specs {
		margin: 0.25rem 0 1rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-listing-detail__stats {
		display: flex;
		gap: 0.75rem;
		padding-bottom: 1rem;
		margin-bottom: 1rem;
	}
	.rt-listing-detail__stat {
		display: flex;
		flex-direction: column;
	}
	.rt-listing-detail__stat-value {
		font-size: var(--rt-title-size);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-listing-detail__stat-label {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-listing-detail__extra {
		padding-bottom: var(--rt-space-3);
	}

	.rt-listing-detail__row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: var(--rt-space-3) 0;
	}
	.rt-listing-detail__row-text {
		display: flex;
		flex-direction: column;
	}
	.rt-listing-detail__row-title {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-listing-detail__row-meta {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.rt-listing-detail__verified-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-ink);
		flex-shrink: 0;
	}

	.rt-listing-detail__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem var(--rt-space-5);
	}

	/* Desktop — lives inside SearchMap's homes panel, which supplies the card. */
	.rt-listing-detail--desktop {
		display: flex;
		flex-direction: column;
		max-width: none;
		width: 100%;
		height: 100%;
		min-height: 0;
		border-radius: 0;
		box-shadow: none;
	}
	.rt-listing-detail--desktop .rt-listing-detail__media svg {
		height: 12rem;
	}
	.rt-listing-detail--desktop .rt-listing-detail__body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}

	.rt-listing-detail__price {
		display: flex;
		flex-direction: column;
	}
	.rt-listing-detail__price-original {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		text-decoration: line-through;
	}
	.rt-listing-detail__price-current {
		font-size: var(--rt-title-size);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-listing-detail__cut {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
</style>

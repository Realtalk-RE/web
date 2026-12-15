<script>
	/**
	 * RealTalk ManagerReview — canvas artboard 12 "Property manager reviews". A Lift card: the
	 * company in Title and where / what it charges, the headline numbers (StatStrip), a
	 * rating bar per question (Ink on Line, out of 5), and one verified owner's review.
	 *
	 * ratings: [{ label, value }] — value out of 5
	 * review: { avatarSrc, handle, verified, context, text }
	 */
	import StatStrip from '../StatStrip/StatStrip.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';

	let { name = '', meta = '', stats = [], ratings = [], review = null } = $props();
</script>

<article class="rt-manager-review">
	<div class="rt-manager-review__who">
		<b class="rt-manager-review__name">{name}</b>
		{#if meta}<span class="rt-manager-review__soft">{meta}</span>{/if}
	</div>

	{#if stats.length}<StatStrip {stats} />{/if}

	{#if ratings.length}
		<div class="rt-manager-review__ratings">
			{#each ratings as rating (rating.label)}
				<div class="rt-manager-review__rating">
					<span>{rating.label}</span>
					<span class="rt-manager-review__bar" aria-hidden="true">
						<span style:width="{(rating.value / 5) * 100}%"></span>
					</span>
					<b aria-label="{rating.value.toFixed(1)} out of 5">{rating.value.toFixed(1)}</b>
				</div>
			{/each}
		</div>
	{/if}

	{#if review}
		<div class="rt-manager-review__review">
			<Avatar src={review.avatarSrc} seed={name} alt="" size={40} />
			<div class="rt-manager-review__review-words">
				<span class="rt-manager-review__review-head">
					<b>{review.handle}</b>
					{#if review.verified}<Badge kind="verified-owner" />{/if}
					{#if review.context}<span class="rt-manager-review__soft">{review.context}</span>{/if}
				</span>
				<span>{review.text}</span>
			</div>
		</div>
	{/if}
</article>

<style>
	.rt-manager-review {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: 1.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-manager-review__who {
		display: flex;
		flex-direction: column;
	}
	.rt-manager-review__name {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-manager-review__soft {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-manager-review__ratings {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rt-manager-review__rating {
		display: grid;
		grid-template-columns: 10.625rem minmax(0, 1fr) 2rem;
		gap: 0.75rem;
		align-items: center;
	}
	.rt-manager-review__rating b {
		text-align: right;
	}
	.rt-manager-review__bar {
		height: 6px;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-manager-review__bar span {
		display: block;
		height: 6px;
		background: var(--rt-ink);
	}

	.rt-manager-review__review {
		display: flex;
		gap: 0.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
	}
	.rt-manager-review__review-words {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-manager-review__review-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
</style>

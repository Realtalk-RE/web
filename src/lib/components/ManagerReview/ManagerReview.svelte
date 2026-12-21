<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Surface from '../Surface/Surface.svelte';
	import StatStrip from '../StatStrip/StatStrip.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';

	let { name = '', meta = '', stats = [], ratings = [], review = null, loading = false } = $props();
</script>
<Surface padded={false} fill>

<article class="rt-manager-review">
	<div class="rt-manager-review__who">
		<b class="rt-manager-review__name">{#if loading}<Skeleton width="12rem" />{:else}{name}{/if}</b>
		{#if loading}<span class="rt-manager-review__soft"><Skeleton width="10rem" /></span>
		{:else if meta}<span class="rt-manager-review__soft">{meta}</span>{/if}
	</div>

	{#if stats.length}<StatStrip {stats} {loading} />{/if}

	{#if ratings.length}
		<div class="rt-manager-review__ratings">
			{#each ratings as rating (rating.label)}
				<div class="rt-manager-review__rating">
					<span>{rating.label}</span>
					<span class="rt-manager-review__bar" aria-hidden="true">
						{#if !loading}<span style:width="{(rating.value / 5) * 100}%"></span>{/if}
					</span>
					{#if loading}
						<b><Skeleton /></b>
					{:else}
						<b aria-label="{rating.value.toFixed(1)} out of 5">{rating.value.toFixed(1)}</b>
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	{#if loading}
		<div class="rt-manager-review__review">
			<Skeleton kind="circle" />
			<div class="rt-manager-review__review-words rt-manager-review__review-words--loading">
				<b><Skeleton width="7rem" /></b>
				<span><Skeleton lines={3} /></span>
			</div>
		</div>
	{:else if review}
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

</Surface>
<style>
	.rt-manager-review {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: 1.5rem;
		border-radius: inherit;
		corner-shape: inherit;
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
	.rt-manager-review__review-words--loading {
		flex: 1;
	}
	.rt-manager-review__review-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
</style>

<script>
	/**
	 * RealTalk SpacesRoomCard — directory/feed preview for a live or scheduled audio room.
	 * Host avatars (AvatarGroup), title, live/listener status. The whole card is the tap
	 * target (same convention as ArticleCard) rather than a per-card filled button, since
	 * rule 01 allows only one filled-blue control per screen and this card repeats in a rail.
	 */
	import Card from '../Card/Card.svelte';
	import AvatarGroup from '../Avatar/AvatarGroup.svelte';
	import LiveIndicator from '../LiveIndicator/LiveIndicator.svelte';

	let {
		title = '',
		hosts = [], // [{ src, alt }]
		listenerCount = 0,
		live = false,
		scheduledLabel = '', // shown instead of listener count when not live
		onclick
	} = $props();
</script>

<Card padding="1rem">
	<button type="button" class="rt-spaces-room-card" {onclick} disabled={!onclick}>
		<div class="rt-spaces-room-card__top">
			<AvatarGroup people={hosts} size={32} max={4} />
			{#if live}<LiveIndicator />{/if}
		</div>
		{#if title}<h3 class="rt-spaces-room-card__title">{title}</h3>{/if}
		<p class="rt-spaces-room-card__meta">
			{live ? `${listenerCount.toLocaleString()} listening` : scheduledLabel}
		</p>
	</button>
</Card>

<style>
	.rt-spaces-room-card {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: 100%;
		text-align: left;
		background: none;
		border: none;
		padding: 0;
		font-family: var(--rt-font-family);
		cursor: pointer;
	}
	.rt-spaces-room-card:disabled {
		cursor: default;
	}
	.rt-spaces-room-card__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.rt-spaces-room-card__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.rt-spaces-room-card__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
</style>

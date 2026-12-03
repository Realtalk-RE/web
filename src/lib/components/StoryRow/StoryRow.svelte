<script>
	/**
	 * RealTalk StoryRow — canvas artboard 09 "Articles". A story in a list: an optional kicker
	 * pill (Wash, Ink 2), the headline in Title, a one-line dek, a meta line (date · read time
	 * · likes), and a 160 × 120 Squircle 24 photo on the right. Line under.
	 */
	let {
		href = '#',
		kicker = '',
		title = '',
		dek = '',
		meta = '',
		image = '',
		imageAlt = ''
	} = $props();
</script>

<a class="rt-story-row" {href}>
	<span class="rt-story-row__words">
		{#if kicker}<span class="rt-story-row__kicker">{kicker}</span>{/if}
		<b class="rt-story-row__title">{title}</b>
		{#if dek}<span class="rt-story-row__dek">{dek}</span>{/if}
		{#if meta}<span class="rt-story-row__meta">{meta}</span>{/if}
	</span>
	{#if image}<img class="rt-story-row__image" src={image} alt={imageAlt} />{/if}
</a>

<style>
	.rt-story-row {
		display: flex;
		gap: 1.25rem;
		padding: 1.25rem 1.5rem;
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-story-row:hover {
		background: var(--rt-wash);
	}
	.rt-story-row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-story-row__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-story-row__kicker {
		align-self: flex-start;
		height: 1.5rem;
		padding: 0 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: 1.5rem;
		font-weight: 600;
	}
	.rt-story-row__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-story-row__dek {
		color: var(--rt-ink-2);
	}
	.rt-story-row__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-story-row__image {
		flex: none;
		width: 10rem;
		height: 7.5rem;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	@media (max-width: 30rem) {
		.rt-story-row__image {
			width: 6rem;
			height: 4.5rem;
		}
	}
</style>

<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Button from '#lib/components/Button/Button.svelte';

	let { tile } = $props();

	const external = (to) =>
		to?.external ? { target: '_blank', rel: 'noopener noreferrer' } : { target: undefined };
</script>

<article class="promo" aria-label={tile.label}>
	<SectionHead title={tile.label} level={3} size="title" />
	<div
		class="promo__body"
		class:promo__body--side={tile.shape === 'mark' || tile.shape === 'cover'}
	>
		{#if tile.image}
			<img
				class="promo__image promo__image--{tile.shape ?? 'banner'}"
				src={tile.image}
				alt={tile.imageAlt ?? ''}
				loading="lazy"
			/>
		{/if}
		<div class="promo__words">
			<h4 class="promo__title">{tile.title}</h4>
			{#if tile.body}<p class="promo__text">{tile.body}</p>{/if}
		</div>
	</div>
	<div class="promo__actions">
		<Button variant="primary" size="compact" href={tile.cta.href} {...external(tile.cta)}
			>{tile.cta.label}</Button
		>
		{#if tile.link}
			<Button variant="link" size="small" href={tile.link.href}>{tile.link.label}</Button>
		{/if}
	</div>
	{#if tile.note}<p class="promo__note">{tile.note}</p>{/if}
</article>

<style>
	.promo {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.promo__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.promo__body--side {
		flex-direction: row;
		align-items: center;
	}
	.promo__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.promo__image {
		display: block;
		border-radius: var(--rt-radius-card);
	}
	.promo__image--banner {
		width: 100%;
		aspect-ratio: 480 / 197;
		object-fit: cover;
	}
	.promo__image--logo {
		width: auto;
		max-width: 60%;
		height: var(--rt-space-8);
		object-fit: contain;
		object-position: left center;
	}
	.promo__image--mark {
		flex: none;
		width: var(--rt-space-8);
		height: var(--rt-space-8);
		object-fit: contain;
	}
	.promo__image--cover {
		flex: none;
		width: var(--rt-space-8);
		aspect-ratio: 3 / 4;
		object-fit: cover;
		box-shadow: var(--rt-shadow-raise);
	}
	.promo__title {
		margin: 0;
		font-size: var(--rt-h5-size);
		line-height: var(--rt-h5-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.promo__text,
	.promo__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.promo__note {
		font-size: var(--rt-caption-size);
		line-height: var(--rt-caption-line);
	}
	.promo__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
</style>

<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import SectionHead from '../SectionHead/SectionHead.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import StarRating from '../StarRating/StarRating.svelte';
	import Surface from '../Surface/Surface.svelte';

	let { sources = [], preview = 1 } = $props();

	let picked = $state('');
	let expanded = $state(false);

	const source = $derived(sources.find((s) => s.id === picked) ?? sources[0]);
	const shown = $derived(expanded ? source.reviews : source.reviews.slice(0, preview));

	function pick(id) {
		picked = id;
		expanded = false;
	}
</script>

{#if source}
	<Surface as="section" padded aria-label="Reviews">
		<div class="rt-reviews-card">
			<SectionHead title="Reviews">
				{#snippet action()}<StarRating value={source.rating} />{/snippet}
			</SectionHead>
			{#if sources.length > 1}
				<SegmentedControl
					options={sources.map(({ id, label }) => ({ id, label }))}
					active={source.id}
					label="Whose reviews"
					onchange={pick}
				/>
			{/if}
			{#each shown as review (review.id)}
				<article class="rt-reviews-card__review">
					<div class="rt-reviews-card__who">
						<Avatar src={review.avatarSrc} seed={review.name} size={36} />
						<div class="rt-reviews-card__by">
							<b>{review.name}</b>
							<span>{review.time}</span>
						</div>
					</div>
					<p>{review.text}</p>
				</article>
			{/each}
			{#if source.reviews.length > preview}
				<button
					type="button"
					class="rt-reviews-card__more"
					aria-expanded={expanded}
					onclick={() => (expanded = !expanded)}>{expanded ? 'See less' : 'See more'}</button
				>
			{/if}
		</div>
	</Surface>
{/if}

<style>
	.rt-reviews-card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
	.rt-reviews-card__review {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.rt-reviews-card__review p {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.rt-reviews-card__who {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.rt-reviews-card__by {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-reviews-card__by b {
		font-weight: 600;
	}
	.rt-reviews-card__by span {
		color: var(--rt-ink-2);
	}
	.rt-reviews-card__more {
		position: relative;
		align-self: flex-start;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-blue-text);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-reviews-card__more::after {
		content: '';
		position: absolute;
		inset: calc(-1 * var(--rt-space-3)) calc(-1 * var(--rt-space-2));
	}
	.rt-reviews-card__more:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

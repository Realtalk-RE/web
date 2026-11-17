<script>
	import Icon from '../Icon/Icon.svelte';
	import Tag from '../Tag/Tag.svelte';
	import AvatarGroup from '../Avatar/AvatarGroup.svelte';

	let {
		variant = 'card',
		time = '',
		title = '',
		host = '',
		hostIcon = 'house-split',
		place = '',
		image = '',
		imageAlt = '',
		status = '',
		people = [],
		href
	} = $props();
</script>

<svelte:element
	this={href ? 'a' : 'div'}
	{href}
	class="rt-timeline-event rt-timeline-event--{variant}"
>
	<span class="rt-timeline-event__text">
		{#if time}<span class="rt-timeline-event__time">{time}</span>{/if}
		<span class="rt-timeline-event__title">{title}</span>
		{#if host}
			<span class="rt-timeline-event__line"><Icon name={hostIcon} size={16} />{host}</span>
		{/if}
		{#if place}
			<span class="rt-timeline-event__line"><Icon name="pin" size={16} />{place}</span>
		{/if}
		{#if status || people.length}
			<span class="rt-timeline-event__meta">
				{#if status}<Tag label={status} />{/if}
				{#if people.length}<AvatarGroup {people} max={4} size={24} />{/if}
			</span>
		{/if}
	</span>
	{#if image}
		<img class="rt-timeline-event__thumb" src={image} alt={imageAlt} loading="lazy" />
	{/if}
</svelte:element>

<style>
	.rt-timeline-event {
		display: flex;
		gap: 1rem;
		align-items: flex-start;
		justify-content: space-between;
		box-sizing: border-box;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.rt-timeline-event--card {
		padding: 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-timeline-event--row {
		flex-direction: row-reverse;
		justify-content: flex-end;
		padding-block: 0.5rem;
	}
	.rt-timeline-event__text {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}
	.rt-timeline-event__time,
	.rt-timeline-event__line {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-timeline-event__line {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.rt-timeline-event__title {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-body-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.rt-timeline-event__meta {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin-top: 0.25rem;
	}
	.rt-timeline-event__thumb {
		flex-shrink: 0;
		width: 6rem;
		height: 6rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
		background: var(--rt-wash);
	}
	.rt-timeline-event--row .rt-timeline-event__thumb {
		width: 5rem;
		height: 5rem;
	}
	a.rt-timeline-event--card:hover {
		background: var(--rt-motion-tint);
	}
	a.rt-timeline-event:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (max-width: 480px) {
		.rt-timeline-event__thumb {
			width: 5rem;
			height: 5rem;
		}
	}
</style>

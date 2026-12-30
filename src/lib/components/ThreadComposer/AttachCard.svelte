<script>
	import Icon from '../Icon/Icon.svelte';

	let { item, onpick } = $props();
</script>

<svelte:element
	this={onpick ? 'button' : 'div'}
	type={onpick ? 'button' : undefined}
	role={onpick ? undefined : 'group'}
	aria-label={onpick ? undefined : item.title}
	class="rt-attach-card"
	class:rt-attach-card--photo={item.kind === 'property'}
	onclick={onpick ? () => onpick(item) : undefined}
>
	{#if item.kind === 'property'}
		<span class="rt-attach-card__photo">
			{#if item.image}
				<img src={item.image} alt="" loading="lazy" referrerpolicy="no-referrer" />
			{:else}
				<Icon name="home" size={24} />
			{/if}
		</span>
		<span class="rt-attach-card__value">{item.value}</span>
		<span class="rt-attach-card__line">{item.title}</span>
		<span class="rt-attach-card__line rt-attach-card__line--quiet">{item.note}</span>
	{:else}
		<span class="rt-attach-card__head">
			<span class="rt-attach-card__icon"><Icon name={item.icon} size={16} /></span>
			<span class="rt-attach-card__name">{item.title}</span>
			{#if item.date}<span class="rt-attach-card__date">{item.date}</span>{/if}
		</span>
		<span class="rt-attach-card__value" class:rt-attach-card__value--up={item.up}>{item.value}</span>
		{#each item.rows ?? [] as row (row.label)}
			<span class="rt-attach-card__row">
				<span>{row.label}</span>
				<b>{row.value}</b>
			</span>
		{/each}
	{/if}
</svelte:element>

<style>
	.rt-attach-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 100%;
		padding: var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: left;
	}
	button.rt-attach-card {
		cursor: pointer;
		transition: scale var(--rt-motion-press) var(--rt-motion-ease);
	}
	button.rt-attach-card:active {
		scale: 0.97;
	}
	button.rt-attach-card:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-attach-card--photo {
		padding: var(--rt-space-2) var(--rt-space-2) var(--rt-space-3);
	}
	.rt-attach-card--photo > :not(.rt-attach-card__photo) {
		padding-inline: var(--rt-space-1);
	}
	.rt-attach-card__photo {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 16 / 10;
		margin-bottom: var(--rt-space-2);
		overflow: hidden;
		border-radius: var(--rt-radius-control);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.rt-attach-card__photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-attach-card__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
		margin-bottom: var(--rt-space-2);
		font-weight: 600;
	}
	.rt-attach-card__icon {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-attach-card__value {
		overflow: hidden;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		font-variant-numeric: tabular-nums;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-attach-card__value--up {
		color: var(--rt-up);
	}
	.rt-attach-card__line {
		overflow: hidden;
		min-width: 0;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-attach-card__line--quiet {
		color: var(--rt-ink-2);
	}
	.rt-attach-card__name {
		display: -webkit-box;
		overflow: hidden;
		min-width: 0;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}
	.rt-attach-card__date {
		flex: none;
		margin-left: auto;
		color: var(--rt-ink-2);
		font-weight: var(--rt-weight-regular);
	}
	.rt-attach-card__value + .rt-attach-card__row {
		margin-top: var(--rt-space-2);
	}
	.rt-attach-card__row {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.rt-attach-card__row b {
		overflow: hidden;
		color: var(--rt-ink);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: reduce) {
		button.rt-attach-card {
			transition: none;
		}
		button.rt-attach-card:active {
			scale: none;
		}
	}
</style>

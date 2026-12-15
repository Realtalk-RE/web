<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		title = '',
		href = '',
		sub = '',
		value = '',
		showImage = false,
		image = '',
		imageAlt = '',
		progress = null,
		onprogress,
		status,
		action,
		dragging = false,
		...rest
	} = $props();

	let brokenImage = $state('');
	const complete = $derived(progress && progress.total > 0 && progress.done === progress.total);
</script>

<article class="rt-deal-card" class:rt-deal-card--dragging={dragging} {...rest}>
	{#if showImage}
		<div class="rt-deal-card__photo">
			{#if image && image !== brokenImage}
				<img
					src={image}
					alt={imageAlt}
					loading="lazy"
					draggable="false"
					referrerpolicy="no-referrer"
					onerror={() => (brokenImage = image)}
				/>
			{:else}
				<Icon name="home" size={20} />
			{/if}
		</div>
	{/if}
	<div class="rt-deal-card__words">
		{#if href}
			<a class="rt-deal-card__title" {href} {title}>{title}</a>
		{:else}
			<b class="rt-deal-card__title">{title}</b>
		{/if}
		{#if sub}<span class="rt-deal-card__sub">{sub}</span>{/if}
		{#if value}<span class="rt-deal-card__value">{value}</span>{/if}
		{#if progress}
			<button
				type="button"
				class="rt-deal-card__progress"
				class:rt-deal-card__progress--done={complete}
				onclick={() => onprogress?.()}
				aria-label="{progress.done} of {progress.total} steps done"
			>
				<Icon name={complete ? 'check' : 'clock'} size={14} />
				{progress.done}/{progress.total}
			</button>
		{/if}
	</div>
	{#if status || action}
		<div class="rt-deal-card__side">
			{@render status?.()}
			{@render action?.()}
		</div>
	{/if}
</article>

<style>
	.rt-deal-card {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
		cursor: grab;
		transition: background-color var(--rt-motion-press) ease-out;
	}
	@media (hover: hover) {
		.rt-deal-card:hover {
			background: color-mix(in srgb, var(--rt-wash), var(--rt-ink) 6%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-deal-card {
			transition: none;
		}
	}
	.rt-deal-card--dragging {
		opacity: 0.4;
	}

	.rt-deal-card__photo {
		display: grid;
		flex: none;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
	}
	.rt-deal-card__photo img {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
	}

	.rt-deal-card__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.rt-deal-card__title {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.rt-deal-card__title:focus-visible,
	.rt-deal-card__progress:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-deal-card__sub {
		color: var(--rt-ink-2);
	}
	.rt-deal-card__value {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-up);
	}
	.rt-deal-card__progress {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		margin-top: var(--rt-space-1);
		padding: 0 var(--rt-space-2);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		font: inherit;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-deal-card__progress--done {
		color: var(--rt-up);
	}

	.rt-deal-card__side {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		align-self: stretch;
		gap: var(--rt-space-1);
	}
</style>

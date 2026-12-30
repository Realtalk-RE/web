<script>
	import Icon from '../Icon/Icon.svelte';
	import ProgressRing from '../ProgressRing/ProgressRing.svelte';
	import Surface from '../Surface/Surface.svelte';

	let {
		title = '',
		href = '',
		sub = '',
		value = '',
		valueUp = true,
		showImage = false,
		image = '',
		imageAlt = '',
		progress = null,
		onopen,
		status,
		action,
		nextLabel = '',
		onnext,
		dragging = false,
		...rest
	} = $props();

	let brokenImage = $state('');
	function openTitle(event) {
		if (!onopen || event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		onopen();
	}

	const complete = $derived(progress && progress.total > 0 && progress.done === progress.total);
</script>

<Surface tone="well" padded={false} style={dragging ? 'opacity: 0.4' : undefined}>
<article class="rt-deal-card" {...rest}>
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
			<a class="rt-deal-card__title" {href} {title} onclick={openTitle}>{title}</a>
		{:else}
			<b class="rt-deal-card__title">{title}</b>
		{/if}
		{#if sub}<span class="rt-deal-card__sub">{sub}</span>{/if}
		{#if value}<span class="rt-deal-card__value" class:rt-deal-card__value--up={valueUp}>{value}</span>{/if}
	</div>
	{#if status || action || onnext}
		<div class="rt-deal-card__tools">
			{@render status?.()}
			{@render action?.()}
			{#if onnext}
				<button
					type="button"
					class="rt-deal-card__next"
					aria-label={nextLabel}
					title={nextLabel}
					onclick={() => onnext()}
				>
					<Icon name="chevron-right" size={16} />
				</button>
			{/if}
		</div>
	{/if}
	{#if progress}
		<button
			type="button"
			class="rt-deal-card__progress"
			class:rt-deal-card__progress--done={complete}
			onclick={() => onopen?.()}
		>
			{#if complete}
				<Icon name="check" size={20} />
			{:else}
				<ProgressRing done={progress.done} total={progress.total} size={20} tone={progress.tone} />
			{/if}
			<span class="rt-deal-card__step">
				{#if complete}
					<span class="rt-deal-card__step-name">All {progress.total} steps done</span>
				{:else}
					<span class="rt-deal-card__step-count">Step {progress.step} of {progress.total}</span>
					<span class="rt-deal-card__step-name">{progress.name}</span>
				{/if}
			</span>
		</button>
	{/if}
</article>
</Surface>

<style>
	.rt-deal-card {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		column-gap: var(--rt-space-2);
		padding: 2px;
		border-radius: inherit;
		corner-shape: inherit;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
		cursor: grab;
		transition: background-color var(--rt-motion-press) ease-out;
	}
	@media (hover: hover) {
		.rt-deal-card:hover {
			background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-deal-card {
			transition: none;
		}
	}
	.rt-deal-card__photo {
		display: grid;
		margin: var(--rt-space-1) 0 var(--rt-space-1) var(--rt-space-1);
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
		box-sizing: border-box;
		padding: var(--rt-space-1) 0 var(--rt-space-1) var(--rt-space-1);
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
	.rt-deal-card__progress:focus-visible,
	.rt-deal-card__next:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-deal-card__sub {
		color: var(--rt-ink-2);
	}
	.rt-deal-card__value {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}
	.rt-deal-card__value--up {
		color: var(--rt-up);
	}
	.rt-deal-card__progress {
		display: flex;
		flex: 0 0 100%;
		align-items: center;
		gap: var(--rt-space-3);
		min-height: 2.75rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 0;
		border-radius: calc(var(--rt-radius-well) - 2px);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		font: inherit;
		text-align: start;
		color: var(--rt-ink);
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-deal-card__progress:hover {
			background: color-mix(in srgb, var(--rt-ink) 14%, transparent);
		}
	}
	.rt-deal-card__step {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-deal-card__step-count {
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
	}
	.rt-deal-card__step-name {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.rt-deal-card__progress--done {
		color: var(--rt-up);
	}

	.rt-deal-card__title[href]::after {
		position: absolute;
		inset: 0;
		content: '';
	}
	.rt-deal-card__progress,
	.rt-deal-card__tools {
		position: relative;
	}
	.rt-deal-card__tools {
		--rt-deal-tool: 2rem;
		display: grid;
		flex: none;
		grid-template-rows: repeat(2, minmax(var(--rt-deal-tool), 1fr));
		grid-auto-flow: column;
		grid-auto-columns: var(--rt-deal-tool);
		align-self: stretch;
	}
	.rt-deal-card__tools > :global(button:not(:disabled)) {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		aspect-ratio: auto;
		padding: 0;
		border: 0;
		border-radius: calc(var(--rt-radius-well) - 2px);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: var(--rt-ink-2);
		cursor: pointer;
		transition: background-color var(--rt-motion-press) ease-out;
	}
	.rt-deal-card__tools > :global(button::after) {
		content: none;
	}
	@media (pointer: coarse) {
		.rt-deal-card__tools {
			--rt-deal-tool: 2.75rem;
		}
	}
	.rt-deal-card__tools > .rt-deal-card__next {
		grid-row: 1 / -1;
	}
	@media (hover: hover) {
		.rt-deal-card__tools > :global(button:hover:not(:disabled)) {
			background: color-mix(in srgb, var(--rt-ink) 14%, transparent);
			color: var(--rt-ink);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-deal-card__tools > :global(button:not(:disabled)) {
			transition: none;
		}
	}
</style>

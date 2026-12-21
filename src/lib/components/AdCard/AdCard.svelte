<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Surface from '../Surface/Surface.svelte';
	import Icon from '../Icon/Icon.svelte';
	let {
		image = '',
		imageAlt = '',
		tiles = [],
		sponsor = '',
		title = '',
		body = '',
		actionLabel = '',
		loading = false,
		pictured = false,
		onaction
	} = $props();
</script>
<Surface padded={false} fill>

<article class="rt-ad">
	{#if loading && pictured}
		<div class="rt-ad__media"><Skeleton kind="block" /></div>
	{:else if image}
		<img class="rt-ad__media" src={image} alt={imageAlt} />
	{:else if tiles.length}
		<div class="rt-ad__media rt-ad__tiles">
			{#each tiles as tile, i (i)}
				<span class="rt-ad__tile rt-ad__tile--{tile.tone ?? 'up'}">
					<Icon name={tile.icon} size={44} stroke={1.5} />
				</span>
			{/each}
		</div>
	{/if}
	<div class="rt-ad__body">
		<div class="rt-ad__words">
			{#if loading}<span class="rt-ad__sponsor"><Skeleton width="9rem" /></span>
			{:else if sponsor}<span class="rt-ad__sponsor">Sponsored · {sponsor}</span>{/if}
			<span class="rt-ad__title">{#if loading}<Skeleton width="80%" />{:else}{title}{/if}</span>
			{#if loading}<span class="rt-ad__text"><Skeleton lines={2} /></span>
			{:else if body}<span class="rt-ad__text">{body}</span>{/if}
		</div>
		{#if loading}
			<Skeleton kind="block" height="3rem" />
		{:else if actionLabel}
			<button
				type="button"
				class="rt-ad__action"
				class:rt-ad__action--cta={!!sponsor}
				onclick={onaction}
			>
				{actionLabel}
			</button>
		{/if}
	</div>
</article>

</Surface>
<style>
	.rt-ad {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		padding: 0.75rem;
		border-radius: inherit;
		corner-shape: inherit;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-ad__media {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-card) - 0.75rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-ad__tiles {
		background: var(--rt-wash);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.rt-ad__tile {
		width: 6rem;
		height: 6rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-ad__tile--up {
		background: var(--rt-paper);
		color: var(--rt-up);
	}
	.rt-ad__tile--ink {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-ad__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1rem 0.5rem 0.25rem;
	}
	.rt-ad__words {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-ad__sponsor {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-ad__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-ad__text {
		color: var(--rt-ink-2);
	}

	.rt-ad__action {
		height: 3rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-ad__action--cta {
		background: var(--rt-cta);
		box-shadow: none;
		color: var(--rt-on-cta);
	}
	.rt-ad__action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	/** The calculator links inside an open goal card (or the search results). */
	let { links = [], label = '' } = $props();
</script>

<div class="links" role="list" aria-label={label}>
	{#each links as link (link.id)}
		<a class="links__link" role="listitem" href={link.href}>
			<span class="links__icon"><Icon name={link.icon} size={18} stroke={1.75} /></span>
			<span class="links__words">
				<b>{link.name}</b>
				{#if link.note}<span>{link.note}</span>{/if}
			</span>
		</a>
	{/each}
</div>

<style>
	.links {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
		gap: 0.5rem;
		font-family: var(--rt-font-family);
	}
	.links__link {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.625rem 0.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.links__link:hover {
		background: var(--rt-wash);
	}
	.links__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.links__icon {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.75rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	.links__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.links__words b {
		font-weight: 600;
	}
	.links__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

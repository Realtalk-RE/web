<script>
	let { tabs = [], active = '', onchange, onwarm, label = 'Feed' } = $props();
</script>

<nav class="rt-feed-tabs" aria-label={label}>
	{#each tabs as tab (tab.id)}
		<button
			type="button"
			class="rt-feed-tabs__tab"
			aria-current={tab.id === active ? 'page' : undefined}
			onpointerenter={() => onwarm?.(tab.id)}
			onpointerdown={() => onwarm?.(tab.id)}
			onclick={() => onchange?.(tab.id)}
		>
			<span class="rt-feed-tabs__label">
				{tab.label}
				{#if tab.id === active}<span class="rt-feed-tabs__indicator"></span>{/if}
			</span>
		</button>
	{/each}
</nav>

<style>
	.rt-feed-tabs {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		border-bottom: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
	}
	.rt-feed-tabs__tab {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 3.25rem;
		padding: 0 1rem;
		border: 0;
		background: transparent;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		cursor: pointer;
		transition: background-color var(--rt-motion) ease;
	}
	@media (hover: hover) {
		.rt-feed-tabs__tab:hover {
			background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		}
	}
	.rt-feed-tabs__tab[aria-current='page'] {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-feed-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-feed-tabs__label {
		position: relative;
		display: inline-block;
	}
	.rt-feed-tabs__indicator {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(-1 * (3.25rem - var(--rt-body-line)) / 2);
		height: 4px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
	}
</style>

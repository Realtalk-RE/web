<script>
	import StageDial from './StageDial.svelte';

	let { stages = [], active = '', label = 'Stages', onfollow } = $props();

	let rail = $state();

	$effect(() => {
		const tab = active && rail?.querySelector('[aria-current]');
		if (!tab) return;
		rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2 });
	});
</script>

<nav bind:this={rail} class="rt-stage-tabs" aria-label={label}>
	{#each stages as stage (stage.id)}
		<a
			class="rt-stage-tabs__tab"
			href={stage.href}
			aria-current={stage.id === active ? 'page' : undefined}
			data-sveltekit-reset="false"
			onclick={(event) => onfollow?.(event, stage)}
		>
			<StageDial stage={stage.mark ?? stage.id} />
			<span>{stage.label}</span>
			<span class="rt-stage-tabs__count">{stage.count}</span>
		</a>
	{/each}
</nav>

<style>
	.rt-stage-tabs {
		position: relative;
		display: flex;
		flex: 1;
		gap: var(--rt-space-1);
		min-width: 0;
		overflow-x: auto;
		scrollbar-width: none;
		font-family: var(--rt-font-family);
	}
	.rt-stage-tabs::-webkit-scrollbar {
		display: none;
	}
	.rt-stage-tabs__tab {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.5rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}
	.rt-stage-tabs__tab[aria-current] {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	@media (hover: hover) {
		.rt-stage-tabs__tab:hover {
			color: var(--rt-ink);
		}
	}
	.rt-stage-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-stage-tabs__count {
		color: var(--rt-ink-2);
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 767px) {
		.rt-stage-tabs__tab {
			height: 2.75rem;
		}
	}
</style>

<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
	let rail = $state();

	$effect(() => {
		const chosen = rail?.querySelector('[aria-current="page"]');
		if (chosen) rail.scrollLeft = chosen.offsetLeft - (rail.clientWidth - chosen.offsetWidth) / 2;
	});
</script>

<div class="estimators-side">
	<nav class="estimators rt-bleed" bind:this={rail} aria-label="Estimators">
		{#each ESTIMATORS as { id, label, short, href, icon } (id)}
			<Button
				variant={id === active ? 'primary' : 'outline'}
				{href}
				aria-current={id === active ? 'page' : undefined}
			>
				<span class="estimators__icon"><Icon name={icon} size={18} /></span><span
					class="estimators__full">{label}</span
				><span class="estimators__short">{short}</span>
			</Button>
		{/each}
	</nav>
</div>

<style>
	.estimators-side {
		--rt-bleed: var(--rt-gutter);
	}
	.estimators {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		width: 100%;
		max-width: 76rem;
		margin: 0 auto;
		padding-inline: 0;
	}
	.estimators__icon {
		display: contents;
	}
	.estimators__short {
		display: none;
	}
	@media (max-width: 479px) {
		.estimators {
			flex-wrap: nowrap;
			width: auto;
			margin-inline: calc(-1 * var(--rt-bleed, 0rem));
			padding-inline: var(--rt-bleed, 0rem);
			overflow-x: auto;
			scrollbar-width: none;
		}
		.estimators > :global(.rt-button) {
			flex: none;
		}
		.estimators__icon,
		.estimators__full {
			display: none;
		}
		.estimators__short {
			display: inline;
		}
	}
	@media (min-width: 1024px) {
		:global(.with-estimators:has(> .estimators-side .estimators)) {
			display: grid;
			grid-template-columns: 13rem minmax(0, 1fr);
			column-gap: var(--rt-space-7);
			align-items: start;
			box-sizing: border-box;
			max-width: calc(var(--rt-width-max) + 13rem + var(--rt-space-7) + 2 * var(--rt-gutter));
			margin-inline: auto;
		}
		:global(.with-estimators > :not(.estimators-side)) {
			grid-column: 2;
			box-sizing: border-box;
			width: 100%;
		}
		.estimators-side {
			grid-area: 1 / 1 / span 99;
			align-self: stretch;
		}
		.estimators {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
			flex-flow: column nowrap;
		}
		.estimators > :global(.rt-button) {
			justify-content: flex-start;
			width: 100%;
		}
	}
</style>

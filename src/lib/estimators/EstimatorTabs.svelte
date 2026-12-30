<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
</script>

<SubMenu items={ESTIMATORS} {active} label="Estimates">
	<nav class="estimators" aria-label="Estimators">
		{#each ESTIMATORS as { id, label, href, icon } (id)}
			<Button
				size="small"
				variant={id === active ? 'primary' : 'outline'}
				{href}
				aria-current={id === active ? 'page' : undefined}
			>
				<span class="estimators__icon"><Icon name={icon} size={16} /></span>
				{label}
			</Button>
		{/each}
	</nav>
</SubMenu>

<style>
	.estimators {
		--rt-body-size: var(--rt-paragraph-small-size);
		--rt-body-line: var(--rt-paragraph-small-line);
		--rt-body-tracking: var(--rt-paragraph-small-tracking);
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		width: 100%;
		max-width: 76rem;
		margin: 0 auto;
	}
	.estimators__icon {
		display: contents;
	}
</style>

<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
</script>

<nav class="estimators" aria-label="Estimators">
	{#each ESTIMATORS as { id, label, short = label, href, icon } (id)}
		<Button
			variant={id === active ? 'primary' : 'outline'}
			{href}
			aria-current={id === active ? 'page' : undefined}
		>
			<span class="estimators__icon"><Icon name={icon} size={18} /></span>
			<span class="estimators__long">{label}</span>
			<span class="estimators__short">{short}</span>
		</Button>
	{/each}
</nav>

<style>
	.estimators {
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
	.estimators__short {
		display: none;
	}
	@media (max-width: 479px) {
		.estimators {
			flex-wrap: nowrap;
		}
		.estimators > :global(.rt-button) {
			flex: 1;
		}
		.estimators__icon,
		.estimators__long {
			display: none;
		}
		.estimators__short {
			display: inline;
		}
	}
</style>

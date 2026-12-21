<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { label, icon = 'plus', onclick } = $props();
</script>

<div class="rt-floating-action">
	<Button variant="primary" size="large" shape="circle" aria-label={label} title={label} {onclick}>
		<Icon name={icon} size={24} stroke={3} />
	</Button>
</div>

<style>
	.rt-floating-action {
		position: fixed;
		right: calc(var(--rt-space-5) + env(safe-area-inset-right, 0px));
		bottom: calc(var(--rt-space-5) + env(safe-area-inset-bottom, 0px));
		z-index: var(--rt-z-floating);
		border-radius: 50%;
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-floating-action :global(.rt-button) {
		height: 3.5rem;
	}
</style>

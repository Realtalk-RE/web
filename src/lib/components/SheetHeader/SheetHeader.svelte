<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { title, closeLabel = 'Close', onclose } = $props();
</script>

<header class="rt-sheet-header">
	<h2>{title}</h2>
	<Button variant="ghost" shape="circle" size="compact" aria-label={closeLabel} onclick={onclose}>
		<Icon name="x" size={20} />
	</Button>
</header>

<style>
	.rt-sheet-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.rt-sheet-header h2 {
		margin: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
</style>

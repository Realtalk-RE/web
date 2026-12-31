<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	let { onclick } = $props();
</script>

<div class="rehab-adjust-button">
	<Button variant="primary" size="large" aria-haspopup="dialog" {onclick}
		><Icon name="sliders" size={20} /> Adjust this estimate</Button
	>
	<p>Leave parts off or put in your own prices.</p>
</div>

<style>
	.rehab-adjust-button {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		text-align: center;
	}
	.rehab-adjust-button :global(.rt-button) {
		width: 100%;
	}
	.rehab-adjust-button p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

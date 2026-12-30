<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	let { title, onback, onclose, children, footer } = $props();
</script>

<div class="frame">
	<header class="frame__head">
		{#if onback}
			<Button variant="ghost" shape="circle" size="compact" aria-label="Back" onclick={onback}>
				<Icon name="chevron-left" size={20} />
			</Button>
		{/if}
		<h2>{title}</h2>
		<Button variant="ghost" shape="circle" size="compact" aria-label="Close" onclick={onclose}>
			<Icon name="x" size={20} />
		</Button>
	</header>
	<div class="frame__body">{@render children()}</div>
	{#if footer}<footer class="frame__foot">{@render footer()}</footer>{/if}
</div>

<style>
	.frame__head,
	.frame__foot {
		position: sticky;
		z-index: var(--rt-z-sticky);
		background: var(--rt-paper);
		padding: var(--rt-space-3) var(--rt-space-5);
	}
	.frame__head {
		top: 0;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		border-bottom: 1px solid var(--rt-line);
	}
	.frame__head h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.frame__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-space-5);
	}
	.frame__foot {
		bottom: 0;
		border-top: 1px solid var(--rt-line);
	}
</style>

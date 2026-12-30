<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	let { title, onback, onclose, children, footer } = $props();
</script>

<div class="frame">
	<header class="frame__head">
		{#if onback}
			<Button variant="ghost" shape="circle" size="small" aria-label="Back" onclick={onback}>
				<Icon name="chevron-left" size={16} />
			</Button>
		{/if}
		<h2>{title}</h2>
		<Button variant="ghost" shape="circle" size="small" aria-label="Close" onclick={onclose}>
			<Icon name="x" size={16} />
		</Button>
	</header>
	<div class="frame__body">{@render children()}</div>
	{#if footer}<footer class="frame__foot">{@render footer()}</footer>{/if}
</div>

<style>
	.frame {
		--rt-body-size: var(--rt-paragraph-small-size);
		--rt-body-line: var(--rt-paragraph-small-line);
		--rt-body-tracking: var(--rt-paragraph-small-tracking);
		--rt-title-size: var(--rt-h6-size);
		--rt-title-line: var(--rt-h6-line);
		--rt-title-tracking: var(--rt-h6-tracking);
		--rt-hero-size: var(--rt-h2-size);
		--rt-hero-line: var(--rt-h2-line);
	}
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
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) var(--rt-space-5);
	}
	.frame__foot {
		bottom: 0;
		border-top: 1px solid var(--rt-line);
	}
</style>

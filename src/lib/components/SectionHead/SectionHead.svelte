<script>
	import Button from '../Button/Button.svelte';

	let {
		title = '',
		tone = 'ink',
		level = 2,
		size = 'title',
		rule = false,
		href = '',
		linkLabel = 'See all',
		action,
		heading
	} = $props();
</script>

<div class="rt-section-head" class:rt-section-head--rule={rule}>
	{#if heading}
		{@render heading()}
	{:else}
	<svelte:element
		this={`h${level}`}
		class="rt-section-head__title"
		class:rt-section-head__title--blue={tone === 'blue'}
		class:rt-section-head__title--display={size === 'display'}>{title}</svelte:element
	>
	{/if}
	{#if action}
		{@render action()}
	{:else if href}
		<Button variant="outline" size="small" {href}>{linkLabel}</Button>
	{/if}
</div>

<style>
	.rt-section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-family: var(--rt-font-family);
	}

	.rt-section-head--rule {
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-section-head__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}

	.rt-section-head__title--display {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-section-head__title--blue {
		color: var(--rt-blue-text);
	}
</style>

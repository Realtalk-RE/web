<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	let {
		icon = 'receipt',
		title = '',
		note = '',
		label = '',
		href = '',
		onclick,
		target,
		rel,
		strong = false,
		extra
	} = $props();
</script>

<aside class="deal-prompt">
	<span class="deal-prompt__icon"><Icon name={icon} size={18} stroke={1.75} /></span>
	<span class="deal-prompt__words">
		<b>{title}</b>
		{#if note}<span>{note}</span>{/if}
	</span>
	<Button variant={strong ? 'primary' : 'tint'} size="compact" {href} {target} {rel} {onclick}
		>{label}</Button
	>
	{@render extra?.()}
</aside>

<style>
	.deal-prompt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-blue) 20%, transparent);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}
	.deal-prompt__icon {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.deal-prompt__words {
		flex: 1;
		min-width: 12rem;
		display: flex;
		flex-direction: column;
	}
	.deal-prompt__words span {
		color: var(--rt-ink-2);
	}
</style>

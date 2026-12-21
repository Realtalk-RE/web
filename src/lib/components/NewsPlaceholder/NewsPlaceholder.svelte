<script>
	import Icon from '../Icon/Icon.svelte';

	let { label = '', note = '', icon = 'today', action } = $props();
</script>

<div class="rt-news-placeholder">
	{#if label}
		<p class="rt-news-placeholder__label"><Icon name={icon} size={20} />{label}</p>
	{/if}
	{#if note}<p class="rt-news-placeholder__note">{note}</p>{/if}
	{#if action}<div class="rt-news-placeholder__action">{@render action()}</div>{/if}
</div>

<style>
	.rt-news-placeholder {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
		margin-block: auto;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: center;
		color: var(--rt-ink);
	}

	.rt-news-placeholder__label,
	.rt-news-placeholder__note {
		margin: 0;
	}
	.rt-news-placeholder__label {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		font-weight: 600;
	}
	.rt-news-placeholder__note {
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}
	.rt-news-placeholder__action {
		margin-top: var(--rt-space-3);
	}

	@media (max-width: 767px) {
		.rt-news-placeholder {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>

<script>
	import Icon from '../Icon/Icon.svelte';

	let { image = '', imageAlt = '', icon = '', title, note = '', fill = false, action } = $props();
</script>

<div class="rt-empty" class:rt-empty--fill={fill}>
	{#if image}
		<span class="rt-empty__art"><img src={image} alt={imageAlt} width="56" height="56" /></span>
	{:else if icon}
		<span class="rt-empty__art rt-empty__art--icon"><Icon name={icon} size={28} /></span>
	{/if}
	<h3 class="rt-empty__title">{title}</h3>
	{#if note}<p class="rt-empty__note">{note}</p>{/if}
	{#if action}<div class="rt-empty__action">{@render action()}</div>{/if}
</div>

<style>
	.rt-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		padding: 3rem 1.5rem;
		text-align: center;
		font-family: var(--rt-font-family);
	}
	.rt-empty--fill {
		box-sizing: border-box;
		min-height: calc(100vh - var(--rt-chrome-height, 8rem));
		min-height: calc(100dvh - var(--rt-chrome-height, 8rem));
	}
	.rt-empty__art {
		display: grid;
		place-items: center;
		width: 5.5rem;
		height: 5.5rem;
		margin-bottom: 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-empty__art--icon {
		width: 4rem;
		height: 4rem;
		color: var(--rt-ink-2);
	}
	.rt-empty__art img {
		display: block;
		width: 3.5rem;
		height: 3.5rem;
	}
	.rt-empty__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
		text-wrap: balance;
	}
	.rt-empty__note {
		margin: 0;
		max-width: 22rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}
	.rt-empty__action {
		margin-top: 1rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-empty__art {
			animation: rt-empty-rise var(--rt-motion-slow) var(--rt-motion-ease-out) both;
		}
	}

	@keyframes rt-empty-rise {
		from {
			opacity: 0;
			transform: translateY(0.5rem) scale(0.96);
		}
	}
</style>

<script>
	import Icon from '../Icon/Icon.svelte';

	let { eyebrow = 'What’s happening in', name = '', localTime = '', description = '', backdrop, mark, action, credit } = $props();
</script>

<section class="rt-market-hero" aria-label={name}>
	<div class="rt-market-hero__backdrop" aria-hidden="true">
		{@render backdrop?.()}
	</div>
	<div class="rt-market-hero__scrim" aria-hidden="true"></div>
	<div class="rt-market-hero__body">
		<span class="rt-market-hero__mark">
			{#if mark}{@render mark()}{:else}<Icon name="pin" size={28} />{/if}
		</span>
		<p class="rt-market-hero__eyebrow">{eyebrow}</p>
		<h1 class="rt-market-hero__name">{name}</h1>
		{#if localTime}
			<p class="rt-market-hero__time"><Icon name="clock" size={16} />{localTime}</p>
		{/if}
		{#if description}
			<p class="rt-market-hero__description">{description}</p>
		{/if}
		{#if action}
			<div class="rt-market-hero__action">{@render action()}</div>
		{/if}
	</div>
	{#if credit}<p class="rt-market-hero__credit">{@render credit()}</p>{/if}
</section>

<style>
	.rt-market-hero {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: flex-end;
		min-height: min(34rem, 70vh);
		overflow: hidden;
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-market-hero__backdrop {
		position: absolute;
		inset: 0;
		z-index: -2;
	}
	.rt-market-hero__scrim {
		position: absolute;
		inset: 0;
		z-index: -1;
		background:
			linear-gradient(
				to right,
				color-mix(in srgb, var(--rt-screen) 94%, transparent) 0%,
				color-mix(in srgb, var(--rt-screen) 70%, transparent) 38%,
				transparent 70%
			),
			linear-gradient(to bottom, transparent 70%, var(--rt-screen) 100%);
		pointer-events: none;
	}
	.rt-market-hero__body {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		box-sizing: border-box;
		width: 100%;
		max-width: 64rem;
		margin-inline: auto;
		padding: 7rem 1.25rem 3rem;
	}
	.rt-market-hero__mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 4rem;
		height: 4rem;
		margin-bottom: 0.75rem;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
		overflow: hidden;
	}
	.rt-market-hero__eyebrow {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink-2);
	}
	.rt-market-hero__name {
		margin: 0;
		max-width: 20ch;
		font-size: clamp(2.5rem, 8vw, 4rem);
		line-height: 1.05;
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.rt-market-hero__time {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0.25rem 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		font-variant-numeric: tabular-nums;
	}
	.rt-market-hero__description {
		margin: 1rem 0 0;
		max-width: 34rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-wrap: pretty;
	}
	.rt-market-hero__action {
		margin-top: 1rem;
	}
	.rt-market-hero__credit {
		position: absolute;
		right: 1.25rem;
		bottom: 0.75rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-market-hero__credit :global(a) {
		color: inherit;
	}
	@media (min-width: 768px) {
		.rt-market-hero__body {
			padding-inline: 2rem;
		}
	}
</style>

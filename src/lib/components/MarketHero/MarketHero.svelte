<script>
	import Icon from '../Icon/Icon.svelte';

	let { eyebrow = '', name = '', localTime = '', description = '', backdrop, mark, action, credit } = $props();
</script>

<section class="rt-market-hero" aria-label={name}>
	<div class="rt-market-hero__backdrop" aria-hidden="true">
		{@render backdrop?.()}
	</div>
	<div class="rt-market-hero__blur" aria-hidden="true">
		{#each [1, 2, 3, 4, 5] as step (step)}
			<span class="rt-market-hero__blur-step rt-market-hero__blur-step--{step}"></span>
		{/each}
	</div>
	<div class="rt-market-hero__body">
		<span class="rt-market-hero__mark">
			{#if mark}{@render mark()}{:else}<Icon name="pin" size={28} />{/if}
		</span>
		{#if eyebrow}<p class="rt-market-hero__eyebrow">{eyebrow}</p>{/if}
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
		width: 100vw;
		margin-inline: calc(50% - 50vw);
		min-height: min(34rem, 70vh);
		overflow: hidden;
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		color: var(--rt-on-cta);
	}
	.rt-market-hero__backdrop {
		position: absolute;
		inset: 0;
		z-index: -2;
	}
	.rt-market-hero__blur {
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}
	.rt-market-hero__blur-step {
		position: absolute;
		inset: 0;
		-webkit-backdrop-filter: blur(var(--rt-blur-radius));
		backdrop-filter: blur(var(--rt-blur-radius));
		-webkit-mask-image: linear-gradient(to right, var(--rt-ink) var(--rt-blur-solid), transparent var(--rt-blur-end));
		mask-image: linear-gradient(to right, var(--rt-ink) var(--rt-blur-solid), transparent var(--rt-blur-end));
	}
	.rt-market-hero__blur-step--1 {
		--rt-blur-radius: 1px;
		--rt-blur-solid: 55%;
		--rt-blur-end: 75%;
	}
	.rt-market-hero__blur-step--2 {
		--rt-blur-radius: 3px;
		--rt-blur-solid: 45%;
		--rt-blur-end: 65%;
	}
	.rt-market-hero__blur-step--3 {
		--rt-blur-radius: 6px;
		--rt-blur-solid: 35%;
		--rt-blur-end: 55%;
	}
	.rt-market-hero__blur-step--4 {
		--rt-blur-radius: 12px;
		--rt-blur-solid: 25%;
		--rt-blur-end: 45%;
	}
	.rt-market-hero__blur-step--5 {
		--rt-blur-radius: 20px;
		--rt-blur-solid: 15%;
		--rt-blur-end: 35%;
	}
	.rt-market-hero__blur-step--5 {
		background: color-mix(in srgb, var(--rt-ink) 28%, transparent);
	}
	@media (max-width: 767px) {
		.rt-market-hero {
			min-height: min(48rem, 88svh);
		}
		.rt-market-hero__blur-step {
			-webkit-mask-image: linear-gradient(to top, var(--rt-ink) var(--rt-blur-solid), transparent var(--rt-blur-end));
			mask-image: linear-gradient(to top, var(--rt-ink) var(--rt-blur-solid), transparent var(--rt-blur-end));
		}
		.rt-market-hero__blur-step--1 {
			--rt-blur-solid: 40%;
			--rt-blur-end: 56%;
		}
		.rt-market-hero__blur-step--2 {
			--rt-blur-solid: 34%;
			--rt-blur-end: 50%;
		}
		.rt-market-hero__blur-step--3 {
			--rt-blur-solid: 28%;
			--rt-blur-end: 44%;
		}
		.rt-market-hero__blur-step--4 {
			--rt-blur-solid: 22%;
			--rt-blur-end: 38%;
		}
		.rt-market-hero__blur-step--5 {
			--rt-blur-solid: 16%;
			--rt-blur-end: 32%;
		}
		.rt-market-hero__blur-step--5 {
			background: color-mix(in srgb, var(--rt-ink) 40%, transparent);
		}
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
		padding: 7rem var(--rt-gutter) 3rem;
	}
	.rt-market-hero__mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 4rem;
		height: 4rem;
		margin-bottom: 0.75rem;
		border-radius: 50%;
		background: color-mix(in srgb, var(--rt-on-cta) 18%, transparent);
		-webkit-backdrop-filter: blur(24px) saturate(1.4);
		backdrop-filter: blur(24px) saturate(1.4);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-on-cta) 24%, transparent);
		color: var(--rt-on-cta);
		overflow: hidden;
	}
	.rt-market-hero__eyebrow {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: color-mix(in srgb, var(--rt-on-cta) 72%, transparent);
	}
	.rt-market-hero__name {
		margin: 0;
		max-width: 20ch;
		font-size: clamp(2.25rem, 5vw, 3rem);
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
		color: color-mix(in srgb, var(--rt-on-cta) 72%, transparent);
		font-variant-numeric: tabular-nums;
	}
	.rt-market-hero__description {
		margin: 1rem 0 0;
		max-width: 34rem;
		padding-top: 1rem;
		border-top: 1px solid color-mix(in srgb, var(--rt-on-cta) 28%, transparent);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-wrap: pretty;
	}
	.rt-market-hero__action {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}
	.rt-market-hero__action :global(.rt-button--ghost) {
		color: var(--rt-on-cta);
		background: color-mix(in srgb, var(--rt-ink) 24%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-on-cta) 28%, transparent);
	}
	.rt-market-hero__credit {
		position: absolute;
		left: var(--rt-gutter);
		right: var(--rt-gutter);
		bottom: 0.75rem;
		text-align: right;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: color-mix(in srgb, var(--rt-on-cta) 72%, transparent);
	}
	.rt-market-hero__credit :global(a) {
		color: inherit;
	}
	@media (max-width: 767px) {
		.rt-market-hero__mark,
		.rt-market-hero__time {
			display: none;
		}
		.rt-market-hero__body {
			gap: 0;
			padding-bottom: 4rem;
		}
		.rt-market-hero__description {
			color: color-mix(in srgb, var(--rt-on-cta) 72%, transparent);
		}
	}
</style>

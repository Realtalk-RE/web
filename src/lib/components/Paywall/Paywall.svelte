<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Meter from '../Meter/Meter.svelte';
	import PriceChart from '../PriceChart/PriceChart.svelte';
	import ReadsProgress from '../ReadsProgress/ReadsProgress.svelte';

	let {
		variant = 'card',
		reason = '',
		progress = null,
		title = 'Keep going with RealTalk Plus',
		note = 'One flat price, no per-door fees. Free keeps working, and you can cancel in one click.',
		benefits = [],
		plans = [],
		busy = '',
		terms = '',
		ctaLabel = 'See RealTalk Plus',
		links = [],
		level = 2,
		oncta,
		oncheckout
	} = $props();
</script>

{#if variant === 'sheet'}
	<div class="rt-paywall__scrim" data-theme="light" aria-hidden="true"></div>
{/if}
<section class="rt-paywall rt-paywall--{variant}" aria-label="Subscribe to keep reading">
	<div class="rt-paywall__inner">
		{#if progress}
			<ReadsProgress {...progress} />
		{:else if reason}
			<Meter label={reason} />
		{/if}
		<svelte:element this={`h${level}`} class="rt-paywall__title">{title}</svelte:element>
		{#if note}<p class="rt-paywall__note">{note}</p>{/if}
		{#if benefits.length}
			<ul class="rt-paywall__benefits">
				{#each benefits as benefit (benefit)}
					<li>
						<Icon name="check" size={18} stroke={2.5} />
						<span>{benefit}</span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if plans.length}
			<PriceChart {plans} {busy} onselect={oncheckout} />
		{:else}
			<div class="rt-paywall__cta">
				<Button variant="primary" onclick={oncta}>{ctaLabel}</Button>
			</div>
		{/if}
		{#if terms}<p class="rt-paywall__terms">{terms}</p>{/if}
		{#if links.length}
			<nav class="rt-paywall__links" aria-label="Account and legal">
				{#each links as link (link.label)}
					<Button variant="ghost" size="compact" href={link.href ?? '#'}>{link.label}</Button>
				{/each}
			</nav>
		{/if}
	</div>
</section>

<style>
	.rt-paywall {
		display: flex;
		justify-content: center;
		padding: 2.5rem 2rem 1.5rem;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		text-align: center;
	}

	.rt-paywall__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		max-width: 38rem;
	}

	.rt-paywall--card {
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-paywall--sheet {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 30;
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-paywall__scrim {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 29;
		height: 52rem;
		background: linear-gradient(
			to bottom,
			transparent,
			color-mix(in srgb, var(--rt-ink) 22%, transparent)
		);
		pointer-events: none;
	}

	.rt-paywall__title {
		margin: 0.25rem 0 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-paywall__note {
		margin: 0;
		color: var(--rt-ink-2);
	}

	.rt-paywall__benefits {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0.5rem 0;
		padding: 0;
		list-style: none;
		text-align: left;
	}

	.rt-paywall__benefits li {
		display: flex;
		align-items: flex-start;
		gap: 0.625rem;
	}

	.rt-paywall__benefits :global(svg) {
		flex: none;
		margin-top: 0.125rem;
		color: var(--rt-blue-text);
	}

	.rt-paywall__cta {
		margin-top: 0.5rem;
	}

	.rt-paywall__cta :global(.rt-button) {
		padding: 0 2rem;
	}

	.rt-paywall__terms {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-paywall__links {
		align-self: stretch;
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		width: 100%;
		margin: 0.5rem auto 0;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
		box-sizing: border-box;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	@media (max-width: 767px) {
		.rt-paywall {
			padding: 2rem 1.25rem 1.25rem;
		}
	}
</style>

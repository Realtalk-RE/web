<script>
	import Button from '../Button/Button.svelte';
	import Meter from '../Meter/Meter.svelte';
	/**
	 * RealTalk Paywall — canvas N0 "Meter and paywall" and N3 "Article · paywall after 4 reads".
	 * The Meter says why, a Display offer, the terms in Ink 2, one primary action (rule 01), and
	 * a Line-topped row of quiet links.
	 *  - card:  a Squircle 40 card on Lift (N0).
	 *  - sheet: rises from the bottom of the reading page over a scrim (N3, N1 after the fourth
	 *           read). Place it in a positioned container; it fills that container's width.
	 */
	let {
		variant = 'card', // 'card' | 'sheet'
		reason = '',
		title = 'Get unlimited access for $1.99 your first month',
		note = 'Then $12/month. One flat price, no per-door fees, cancel in one click.',
		ctaLabel = 'Claim this offer',
		links = [], // [{ label, href }]
		level = 2,
		oncta
	} = $props();
</script>

{#if variant === 'sheet'}
	<!-- The scrim darkens toward the sheet in light Ink, in both modes. -->
	<div class="rt-paywall__scrim" data-theme="light" aria-hidden="true"></div>
{/if}
<section class="rt-paywall rt-paywall--{variant}" aria-label="Subscribe to keep reading">
	{#if reason}<Meter label={reason} />{/if}
	<svelte:element this={`h${level}`} class="rt-paywall__title">{title}</svelte:element>
	{#if note}<p class="rt-paywall__note">{note}</p>{/if}
	<div class="rt-paywall__cta">
		<Button variant="primary" onclick={oncta}>{ctaLabel}</Button>
	</div>
	{#if links.length}
		<nav class="rt-paywall__links" aria-label="Account and legal">
			{#each links as link (link.label)}<a href={link.href ?? '#'}>{link.label}</a>{/each}
		</nav>
	{/if}
</section>

<style>
	.rt-paywall {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 2.5rem 2rem 1.5rem;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		text-align: center;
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
		height: 40rem;
		background: linear-gradient(
			to bottom,
			transparent,
			color-mix(in srgb, var(--rt-ink) 22%, transparent)
		);
		pointer-events: none;
	}

	.rt-paywall__title {
		margin: 0.5rem 0 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-paywall__note {
		margin: 0;
		color: var(--rt-ink-2);
	}

	.rt-paywall__cta {
		margin-top: 1rem;
	}

	.rt-paywall__cta :global(.rt-button) {
		padding: 0 2rem;
	}

	.rt-paywall__links {
		align-self: stretch;
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		width: 100%;
		max-width: 80rem;
		margin: 1.5rem auto 0;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
		box-sizing: border-box;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-paywall__links a {
		color: var(--rt-ink-2);
		text-decoration: none;
	}

	.rt-paywall__links a:hover {
		color: var(--rt-ink);
	}

	.rt-paywall__links a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

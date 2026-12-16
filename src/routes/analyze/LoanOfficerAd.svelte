<script>
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { LENDING_NOTICE } from '#lib/companies.js';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';

	let { values = {} } = $props();

	const price = $derived(Number(values.price) || 0);
	const down = $derived(values.down === '' || values.down == null ? 25 : Number(values.down) || 0);
	const loan = $derived(Math.round(price * (1 - down / 100)));
	const rate = $derived(Number(values.rate) || 0);

	const headline = $derived(
		loan > 0
			? `Get a real quote on your $${loan.toLocaleString('en-US')} loan`
			: 'Get a real rate for this deal'
	);
	const lead = $derived(
		rate > 0
			? `These numbers use ${rate}%. A loan officer can tell you the rate you’d actually get, before you make an offer.`
			: 'A loan officer can tell you the rate you’d actually get, before you make an offer.'
	);
	const POINTS = ['Competitive rates', 'Licensed loan officers', 'Tons of products'];
</script>

<Surface tone="well" padded={false} as="aside" aria-label="Ad from The One Brokerage">
	<div class="loan-ad">
		<div class="loan-ad__brand">
			<img src={loanOfficer.logo} alt={loanOfficer.logoAlt} />
			<span class="loan-ad__who">
				<b>The One Brokerage</b>
				<span>Want a better number to put in the box? Talk to The One Brokerage today.</span>
				<span>Licensed loan officers only.</span>
			</span>
		</div>
		<h2>{headline}</h2>
		<p>{lead}</p>
		<ul>
			{#each POINTS as point (point)}
				<li><Icon name="check" size={18} />{point}</li>
			{/each}
		</ul>
		<div class="loan-ad__action">
			<Button variant="primary" href={loanOfficer.href} target="_blank" rel="noopener sponsored"
				>Talk to a loan officer</Button
			>
		</div>
		<small>{LENDING_NOTICE}</small>
	</div>
</Surface>

<style>
	.loan-ad {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-6);
		border-radius: inherit;
		color: var(--rt-ink);
	}
	.loan-ad__brand {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.loan-ad__brand img {
		width: 3rem;
		height: 3rem;
		object-fit: contain;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.loan-ad__who {
		display: flex;
		flex-direction: column;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.loan-ad__who span,
	.loan-ad small {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.loan-ad h2 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: 600;
	}
	.loan-ad p {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.loan-ad ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2) var(--rt-space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.loan-ad li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.loan-ad li :global(svg) {
		color: var(--rt-up);
	}
	.loan-ad__action {
		display: flex;
	}
	@media (max-width: 767px) {
		.loan-ad__action :global(.rt-button) {
			flex: 1;
		}
	}
</style>

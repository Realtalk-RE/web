<script>
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
</script>

<svelte:head><title>Checkout canceled · RealTalk</title></svelte:head>

<main class="billing-result">
	<Card padding="var(--rt-space-5)">
		<h1>Checkout canceled</h1>
		<p>Nothing was charged. You can pick a plan again whenever you're ready.</p>
		<Button variant="tertiary" onclick={() => (window.location.href = '/')}>Back to RealTalk</Button
		>
	</Card>
</main>

<style>
	.billing-result {
		max-width: var(--rt-width-narrow);
		margin: 0 auto;
		padding: var(--rt-space-6) var(--rt-gutter);
	}
	.billing-result h1 {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.billing-result p {
		margin: 0 0 var(--rt-space-5);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
</style>

<script>
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Confetti from '#lib/components/Confetti/Confetti.svelte';
	import { page } from '$app/state';

	const sessionId = $derived(page.url.searchParams.get('session_id'));
</script>

<svelte:head><title>Welcome to RealTalk Plus · RealTalk</title></svelte:head>

<main class="billing-result">
	<Card padding="var(--rt-space-5)">
		<Confetti fire={true} />
		<h1>Payment received</h1>
		<p>Your checkout went through. A receipt is on its way to your inbox.</p>
		{#if sessionId}
			<p class="billing-result__ref">Reference: {sessionId}</p>
		{/if}
		<Button onclick={() => (window.location.href = '/me')}>Go to your account</Button>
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
	.billing-result__ref {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
</style>

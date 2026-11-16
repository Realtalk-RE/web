<script>
	import { getToken, useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import PricingModal from '#lib/components/PricingModal/PricingModal.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { cached } from '#lib/cache.js';
	import { limits } from '#lib/meter.js';
	import { PUBLIC_STRIPE_PRICE_ID_MONTHLY, PUBLIC_STRIPE_PRICE_ID_YEARLY } from '$app/env/public';

	const ctx = useClerkContext();
	const viewport = viewportVariant();

	let billing = $state('monthly');
	let prices = $state(null);
	let error = $state('');
	let starting = $state(false);

	$effect(() => {
		loadPrices();
	});

	async function loadPrices() {
		try {
			prices = await cached('membership:prices', async () => {
				const res = await fetch('/api/v1/membership/prices');
				if (!res.ok) throw new Error('Could not load pricing.');
				return res.json();
			});
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not load pricing.';
		}
	}

	function formatPrice(price) {
		if (!price) return '';
		const amount = (price.unit_amount / 100).toLocaleString(undefined, {
			style: 'currency',
			currency: price.currency || 'usd'
		});
		return price.interval === 'year' ? `${amount}/year` : `${amount}/month`;
	}

	const activePrice = $derived(billing === 'yearly' ? prices?.yearly : prices?.monthly);
	const priceLabel = $derived(formatPrice(activePrice) || '—');

	// The membership price ids are public config (not secrets) — same pattern as the Clerk
	// publishable key already in .env — so the client can send the right one straight to
	// POST /api/v1/checkout-sessions without an extra round trip to ask the server which id
	// corresponds to which toggle state.
	const priceIdFor = {
		monthly: PUBLIC_STRIPE_PRICE_ID_MONTHLY,
		yearly: PUBLIC_STRIPE_PRICE_ID_YEARLY
	};

	async function startCheckout() {
		if (!ctx.auth.userId) {
			goto('/auth');
			return;
		}

		starting = true;
		error = '';
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/checkout-sessions', {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ price_id: priceIdFor[billing], mode: 'subscription' })
			});
			const body = await res.json();
			if (!res.ok) throw new Error(body?.error ?? 'Could not start checkout.');
			window.location.href = body.url;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not start checkout.';
			starting = false;
		}
	}
</script>

<svelte:head><title>RealTalk Plus · RealTalk</title></svelte:head>

<main class="membership">
	<PricingModal
		variant={viewport.variant}
		bind:billing
		price={priceLabel}
		rows={[
			{
				label: 'Deal checks with sources',
				free: `${limits.calculator} a month`,
				plus: 'Unlimited'
			},
			{ label: 'News and market stories', free: `${limits.article} a month`, plus: 'Unlimited' },
			{ label: 'Books that match your bank', free: false, plus: 'Soon' }
		]}
		features={[
			{
				icon: 'calculator',
				title: 'Unlimited deal checks',
				subtitle: `Run the numbers on every listing, not just ${limits.calculator} a month.`
			},
			{
				icon: 'today',
				title: 'Every story, every market',
				subtitle: `Read past the ${limits.article} free stories a month.`
			},
			{
				icon: 'bank',
				title: 'Books that match your bank',
				subtitle: 'Every rent and repair, reconciled to your bank account.',
				soon: true
			}
		]}
		onstart={startCheckout}
		onclose={() => goto('/')}
	/>
	{#if starting}
		<p class="membership__status">Opening checkout…</p>
	{/if}
	{#if error}
		<p class="membership__error">{error}</p>
	{/if}
</main>

<style>
	.membership {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		padding: 2rem 1rem;
	}
	.membership__status {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.membership__error {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-error);
	}
</style>

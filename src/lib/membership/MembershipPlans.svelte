<script>
	import { getToken, useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import PricingModal from '#lib/components/PricingModal/PricingModal.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { loadMembershipPrices, formatPrice } from '#lib/membershipPrices.js';
	import { limits } from '#lib/meter.js';
	import { CANCEL_TERMS } from '#lib/plusOffer.svelte.js';
	import { PUBLIC_STRIPE_PRICE_ID_MONTHLY, PUBLIC_STRIPE_PRICE_ID_YEARLY } from '$app/env/public';

	let { overlay = false, open = true, onclose } = $props();

	const ctx = useClerkContext();
	const viewport = viewportVariant();

	let billing = $state('monthly');
	let prices = $state(null);
	let error = $state('');
	let starting = $state(false);
	let requested = false;

	$effect(() => {
		if (!open || requested) return;
		requested = true;
		loadMembershipPrices().then(
			(loaded) => (prices = loaded),
			(err) => (error = err instanceof Error ? err.message : 'Could not load pricing.')
		);
	});

	const activePrice = $derived(billing === 'yearly' ? prices?.yearly : prices?.monthly);
	const priceLabel = $derived(formatPrice(activePrice));

	const priceIdFor = {
		monthly: PUBLIC_STRIPE_PRICE_ID_MONTHLY,
		yearly: PUBLIC_STRIPE_PRICE_ID_YEARLY
	};

	const rows = [
		{ label: 'Deal checks with sources', free: `${limits.calculator} a month`, plus: 'Unlimited' },
		{ label: 'News and market stories', free: `${limits.article} a month`, plus: 'Unlimited' },
		{ label: 'Books that match your bank', free: false, plus: 'Soon' }
	];

	const features = [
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
	];

	async function startCheckout() {
		if (!ctx.auth.userId) {
			onclose?.();
			goto(signInHref());
			return;
		}
		starting = true;
		error = '';
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/checkout-sessions', {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					price_id: activePrice?.price_id ?? priceIdFor[billing],
					mode: 'subscription'
				})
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

<PricingModal
	variant={viewport.variant}
	{overlay}
	{open}
	bind:billing
	price={priceLabel}
	{rows}
	{features}
	cancelNote={CANCEL_TERMS}
	busy={starting}
	{error}
	onstart={startCheckout}
	{onclose}
/>

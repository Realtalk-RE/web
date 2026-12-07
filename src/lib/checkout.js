import { getToken } from 'svelte-clerk';
import { goto } from '$app/navigation';
import { signInHref } from '#lib/auth';
import { PUBLIC_STRIPE_PRICE_ID_MONTHLY, PUBLIC_STRIPE_PRICE_ID_YEARLY } from '$app/env/public';

const fallbackPriceIds = {
	monthly: PUBLIC_STRIPE_PRICE_ID_MONTHLY,
	yearly: PUBLIC_STRIPE_PRICE_ID_YEARLY
};

export async function startPlusCheckout({ signedIn, prices, interval }) {
	if (!signedIn) {
		goto(signInHref());
		return;
	}
	const price = interval === 'yearly' ? prices?.yearly : prices?.monthly;
	const token = await getToken();
	const res = await fetch('/api/v1/checkout-sessions', {
		method: 'POST',
		headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			price_id: price?.price_id ?? fallbackPriceIds[interval],
			mode: 'subscription'
		})
	});
	const body = await res.json();
	if (!res.ok) throw new Error(body?.error ?? 'Could not start checkout.');
	window.location.href = body.url;
}

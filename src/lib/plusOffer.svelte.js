import { loadMembershipPrices, planChart, plusBenefits } from '#lib/membershipPrices.js';
import { startPlusCheckout } from '#lib/checkout.js';
import { limits } from '#lib/meter.js';

export const CANCEL_TERMS =
	'Renews until you cancel. Cancel any time in Settings and keep Plus until the paid period ends.';

export function usePlusOffer(isSignedIn) {
	let prices = $state(null);
	let busy = $state('');
	let error = $state('');

	async function load() {
		if (prices) return;
		try {
			prices = await loadMembershipPrices();
		} catch {
			prices = null;
		}
	}

	async function checkout(interval) {
		busy = interval;
		error = '';
		try {
			await startPlusCheckout({ signedIn: isSignedIn(), prices, interval });
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not start checkout.';
		} finally {
			busy = '';
		}
	}

	return {
		get prices() {
			return prices;
		},
		get plans() {
			return planChart(prices);
		},
		get busy() {
			return busy;
		},
		get terms() {
			return error || CANCEL_TERMS;
		},
		benefits: plusBenefits(limits),
		load,
		checkout
	};
}

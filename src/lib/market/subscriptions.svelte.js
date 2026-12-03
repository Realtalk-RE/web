import { marketFor } from '#lib/market/markets.js';
import { notify } from '#lib/toast/toast.svelte.js';

const STORAGE_KEY = 'rt-subscribed-markets';

function read() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		return Array.isArray(stored) ? stored : [];
	} catch {
		return [];
	}
}

let codes = $state(typeof localStorage === 'undefined' ? [] : read());

export function isSubscribed(code) {
	return codes.includes(code);
}

export function toggleSubscription(code) {
	const following = !codes.includes(code);
	codes = following ? [...codes, code] : codes.filter((c) => c !== code);
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
	} catch {
		return;
	}
	const name = marketFor(code)?.name ?? code;
	notify(following ? `You’re following ${name}.` : `Unfollowed ${name}.`, {
		icon: following ? 'check' : 'minus',
		href: `/markets/${code}`
	});
}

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
	codes = codes.includes(code) ? codes.filter((c) => c !== code) : [...codes, code];
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
	} catch {
		return;
	}
}

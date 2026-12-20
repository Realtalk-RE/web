export const FREE_LOOKS = 3;
const STORE = 'rt_best_way_to_rent_looks';

function read() {
	try {
		const list = JSON.parse(localStorage.getItem(STORE) ?? '[]');
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
}

export function useLook(key) {
	const list = read();
	if (list.includes(key)) return true;
	if (list.length >= FREE_LOOKS) return false;
	try {
		localStorage.setItem(STORE, JSON.stringify([...list, key]));
	} catch {
		return true;
	}
	return true;
}

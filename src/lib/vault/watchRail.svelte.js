const KEY = 'rt-watch-rail-closed';

export const watchRail = $state({ open: true });

export function loadWatchRail() {
	try {
		watchRail.open = localStorage.getItem(KEY) !== '1';
	} catch {
		watchRail.open = true;
	}
}

export function setWatchRail(open) {
	watchRail.open = open;
	try {
		if (open) localStorage.removeItem(KEY);
		else localStorage.setItem(KEY, '1');
	} catch {
		return;
	}
}

export const GUEST_LIMIT_SECONDS = 60;

const STORAGE_KEY = 'rt-guest-seconds';
const OPEN_PATHS = /^\/(auth|share|start|welcome|learn\/play|town|terms|privacy|promise)(\/|$)/;

export const gateApplies = (pathname) => !OPEN_PATHS.test(pathname);

export function readGuestSeconds() {
	try {
		return Number(localStorage.getItem(STORAGE_KEY)) || 0;
	} catch {
		return 0;
	}
}

export function addGuestSecond() {
	const next = readGuestSeconds() + 1;
	try {
		localStorage.setItem(STORAGE_KEY, String(next));
	} catch {
		return next;
	}
	return next;
}

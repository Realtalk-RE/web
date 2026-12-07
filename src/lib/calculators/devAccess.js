import { dev } from '$app/env';

export const LOCKED_PREVIEW_PARAM = 'locked';

export function devUnlocked() {
	if (!dev) return false;
	try {
		return new URLSearchParams(location.search).get(LOCKED_PREVIEW_PARAM) !== '1';
	} catch {
		return true;
	}
}

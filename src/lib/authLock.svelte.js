import { untrack } from 'svelte';

export const authLock = $state({ open: 0, required: 0 });

function changeLock(step, required) {
	untrack(() => {
		authLock.open += step;
		if (required) authLock.required += step;
	});
}

export function lockForAuth(required) {
	changeLock(1, required);
	return () => changeLock(-1, required);
}

export const authLock = $state({ open: 0, required: 0 });

export function lockForAuth(required) {
	authLock.open += 1;
	if (required) authLock.required += 1;
	return () => {
		authLock.open -= 1;
		if (required) authLock.required -= 1;
	};
}

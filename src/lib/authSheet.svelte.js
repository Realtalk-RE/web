export const authSheet = $state({ open: false, next: '' });

export function openAuth(next = '') {
	authSheet.next = next;
	authSheet.open = true;
}

export function closeAuth() {
	authSheet.open = false;
}

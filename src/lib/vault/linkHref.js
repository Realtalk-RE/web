export const HREF_LIMIT = 2000;

export function linkHref(raw) {
	const text = String(raw ?? '').trim();
	if (!text) return '';
	const candidate = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
	try {
		const url = new URL(candidate);
		const allowed = ['http:', 'https:', 'mailto:'].includes(url.protocol);
		return allowed && url.href.length <= HREF_LIMIT ? url.href : '';
	} catch {
		return '';
	}
}

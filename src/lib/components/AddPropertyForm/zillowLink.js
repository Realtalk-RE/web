export function zillowLink(text) {
	let link;
	try {
		link = new URL(String(text ?? '').trim());
	} catch {
		return '';
	}
	const host = link.hostname.toLowerCase();
	const onZillow = host === 'zillow.com' || host.endsWith('.zillow.com');
	if (link.protocol !== 'https:' || !onZillow) return '';
	if (link.username || link.password || link.pathname === '/') return '';
	return link.href;
}

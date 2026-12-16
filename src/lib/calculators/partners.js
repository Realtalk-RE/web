// Partner share links: an agent or lender sends a client any calculator link with
// ?partner=<id> on it, and the result shows who sent it with a way to reach them. The partner
// sticks for the rest of the visit (sessionStorage), so every calculator the client opens next
// still credits them.
//
// For Jason: partners should come from the server (a partner role on the account, its own id,
// logo and contact), with each referred visit and sign-up logged for the partner's report.
// Until then they're listed here.
import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';

export const PARTNERS = {
	'one-brokerage': {
		name: 'The One Brokerage',
		role: 'Lender',
		logo: '/partners/one-brokerage.png',
		note: `Competitive rates. Licensed loan officers. Tons of products. ${COMPANY_NOTE} ${LENDING_NOTICE}`,
		label: 'Talk to The One Brokerage',
		href: 'https://www.theonebrokerage.com'
	}
};

export const PARTNER_PARAM = 'partner';
const STORE = 'rt_partner';

/** The partner who sent this visitor, from the link or earlier in the visit, or null. */
export function currentPartner(url) {
	const asked = url?.searchParams.get(PARTNER_PARAM);
	try {
		if (asked && PARTNERS[asked]) sessionStorage.setItem(STORE, asked);
		const id = asked && PARTNERS[asked] ? asked : sessionStorage.getItem(STORE);
		return id && PARTNERS[id] ? { id, ...PARTNERS[id] } : null;
	} catch {
		return asked && PARTNERS[asked] ? { id: asked, ...PARTNERS[asked] } : null;
	}
}

/** A calculator link with the partner on it, for a partner to send a client. */
export function partnerHref(path, id) {
	const url = new URL(path, 'https://realtalk.local');
	url.searchParams.set(PARTNER_PARAM, id);
	return `${url.pathname}${url.search}`;
}

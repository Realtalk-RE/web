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

export function partnerHref(path, id) {
	const url = new URL(path, 'https://realtalk.local');
	url.searchParams.set(PARTNER_PARAM, id);
	return `${url.pathname}${url.search}`;
}

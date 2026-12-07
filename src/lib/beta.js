import { AGENT_REFERRAL_CONTACT } from '#lib/companies.js';

export const BETA = false;

/** Where beta feedback goes (the same inbox as agent referrals, until David picks another). */
export const FEEDBACK_EMAIL = AGENT_REFERRAL_CONTACT;

/** A feedback email, with the page it came from. */
export function feedbackHref(page = '') {
	const body = `What happened, or what would make RealTalk better:\n\n\n${page ? `Page: ${page}\n` : ''}`;
	return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('RealTalk beta feedback')}&body=${encodeURIComponent(body)}`;
}

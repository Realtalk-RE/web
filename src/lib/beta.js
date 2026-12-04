// The beta: every signed-in member gets every feature, free, while we test. Paywalls, free-use
// limits and the Plus and Elite plans wait until it ends (the plan ideas are saved in
// docs/plans-later.md). Set BETA to false to bring them back; nothing else needs to change.
import { AGENT_REFERRAL_CONTACT } from '#lib/companies.js';

export const BETA = true;

/** Where beta feedback goes (the same inbox as agent referrals, until David picks another). */
export const FEEDBACK_EMAIL = AGENT_REFERRAL_CONTACT;

/** A feedback email, with the page it came from. */
export function feedbackHref(page = '') {
	const body = `What happened, or what would make RealTalk better:\n\n\n${page ? `Page: ${page}\n` : ''}`;
	return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('RealTalk beta feedback')}&body=${encodeURIComponent(body)}`;
}

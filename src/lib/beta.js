import { AGENT_REFERRAL_CONTACT } from '#lib/companies.js';

export const BETA = true;

export const FEEDBACK_EMAIL = AGENT_REFERRAL_CONTACT;

export function feedbackHref(page = '') {
	return page ? `/feedback?from=${encodeURIComponent(page)}` : '/feedback';
}

export function feedbackMailto({ page = '', message = '' } = {}) {
	const body = `${message || 'What happened, or what would make RealTalk better:\n\n'}\n\n${page ? `Page: ${page}\n` : ''}`;
	return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('RealTalk beta feedback')}&body=${encodeURIComponent(body)}`;
}

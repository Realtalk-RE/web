import { roleLabel } from '#lib/squad/squad.js';
import { withArticle } from '#lib/people/people.js';

const HELPERS = {
	repairs: {
		role: 'contractor',
		why: 'They walk the house and tell you what the work costs.',
		ask: (place) =>
			`I’m looking at a house${place}. What would you charge to walk through it and price the repairs?`
	},
	preapproval: {
		role: 'lender',
		why: 'They tell you how much you can borrow.',
		ask: (place) =>
			`I want to buy a rental${place}. What do you need from me to get pre-approved, and what rates are you seeing?`
	},
	agent: {
		role: 'agent',
		why: 'They pull comps and write your offer.',
		ask: (place) =>
			`I found a house${place} I want to buy as a rental. Can you help me make an offer?`
	},
	offer: {
		role: 'agent',
		why: 'They know what sellers near you accept.',
		ask: (place) =>
			`I’m writing an offer on a house${place}. What price and terms are sellers taking right now?`
	},
	inspection: {
		role: 'agent',
		why: 'They know which home inspectors are good.',
		ask: (place) => `I’m in escrow on a house${place}. Which home inspector do you trust?`
	},
	appraisal: {
		role: 'lender',
		why: 'They can explain your options if the value comes in low.',
		ask: (place) =>
			`I’m waiting on an appraisal${place}. What are my options if it comes in under the price?`
	},
	loan: {
		role: 'lender',
		why: 'They can tell you what paperwork is left.',
		ask: (place) =>
			`I’m in escrow on a rental${place}. What do lenders usually ask for before final approval?`
	},
	insurance: {
		role: 'manager',
		why: 'They know who insures rentals nearby.',
		ask: (place) => `I’m closing on a rental${place}. Who do you use for landlord insurance?`
	},
	walkthrough: {
		role: 'agent',
		why: 'They walk the house with you and know what to check.',
		ask: (place) =>
			`I’m about to close on a house${place}. What should I check on the final walkthrough?`
	},
	'rehab-done': {
		role: 'contractor',
		why: 'They do the work you priced.',
		ask: (place) =>
			`I own a house${place} that needs work. Are you taking jobs, and when could you start?`
	},
	advertised: {
		role: 'manager',
		why: 'They know what rents for how much, and how fast.',
		ask: (place) =>
			`I’m listing a rental${place}. What rent would you ask, and where would you post it?`
	},
	tenant: {
		role: 'manager',
		why: 'They screen tenants and handle the lease.',
		ask: (place) => `I have a rental${place}. How do you screen tenants, and what do you charge?`
	}
};

const cityName = (city) => city?.label.split(',')[0] ?? '';

export function helperFor(stepId, city) {
	const helper = HELPERS[stepId];
	if (!helper) return null;
	const { role, why, ask } = helper;
	return {
		role,
		why,
		label: roleLabel(role).toLowerCase(),
		title: `Find ${withArticle(roleLabel(role))}`,
		question: ask(city ? ` in ${cityName(city)}` : '')
	};
}

export const questionTo = (person, question) =>
	person ? `@${person.handle} ${question}` : question;

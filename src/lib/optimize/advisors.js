import { loanOfficer, propertyManager } from '#lib/calculators/helpLinks.js';
import { LENDING_NOTICE } from '#lib/companies.js';
import { isFurnished } from './area.js';

const STAYS = {
	...propertyManager,
	logo: '/partners/coast-to-coast.webp',
	logoAlt: 'Coast to Coast Getaways',
	question: 'Want help with a short-term rental?',
	label: 'Talk to a representative',
	company: 'Coast to Coast Getaways',
	fine: ''
};

const LENDER = {
	...loanOfficer,
	question: 'Want to go over your loan options?',
	label: 'Talk to a representative',
	company: 'The One Brokerage',
	fine: LENDING_NOTICE
};

export const COACHING = {
	icon: 'home',
	question: 'Ready for your next property?',
	note: 'We didn’t find many ways to improve what you own. Coaching with David Greene can help you find, finance and buy the next one.',
	label: 'See coaching options',
	href: '/mentorship'
};

const LOAN_MOVES = ['refinance', 'cashout', 'payoff', 'heloc', 'nexthack'];
const STAY_MOVES = ['review', 'listing', 'photos', 'amenities', 'facelift', 'furnish'];
const FURNISHED_MOVES = ['manager', 'sell'];

export function advisorFor(move, house) {
	if (LOAN_MOVES.includes(move.type)) return LENDER;
	if (STAY_MOVES.includes(move.type)) return STAYS;
	return FURNISHED_MOVES.includes(move.type) && isFurnished(house) ? STAYS : null;
}

export function advisorsFor(moves, house) {
	if (isFurnished(house)) return [STAYS, LENDER];
	return moves.some(({ type }) => type === 'furnish') ? [LENDER, STAYS] : [LENDER];
}

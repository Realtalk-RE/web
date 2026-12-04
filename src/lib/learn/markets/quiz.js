/**
 * Find my market: a few quick questions, then the markets that fit, ranked. Everything is worked
 * out here from the market list (scores, prices and places), so the answers never leave the
 * browser unless the member chooses to email them to a lender or an agent.
 */
import { AGENT_REFERRAL_CONTACT, ONE_BROKERAGE_INTAKE } from '#lib/companies.js';

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

export const STATES = {
	AL: 'Alabama',
	AK: 'Alaska',
	AZ: 'Arizona',
	AR: 'Arkansas',
	CA: 'California',
	CO: 'Colorado',
	CT: 'Connecticut',
	DE: 'Delaware',
	DC: 'District of Columbia',
	FL: 'Florida',
	GA: 'Georgia',
	HI: 'Hawaii',
	ID: 'Idaho',
	IL: 'Illinois',
	IN: 'Indiana',
	IA: 'Iowa',
	KS: 'Kansas',
	KY: 'Kentucky',
	LA: 'Louisiana',
	ME: 'Maine',
	MD: 'Maryland',
	MA: 'Massachusetts',
	MI: 'Michigan',
	MN: 'Minnesota',
	MS: 'Mississippi',
	MO: 'Missouri',
	MT: 'Montana',
	NE: 'Nebraska',
	NV: 'Nevada',
	NH: 'New Hampshire',
	NJ: 'New Jersey',
	NM: 'New Mexico',
	NY: 'New York',
	NC: 'North Carolina',
	ND: 'North Dakota',
	OH: 'Ohio',
	OK: 'Oklahoma',
	OR: 'Oregon',
	PA: 'Pennsylvania',
	RI: 'Rhode Island',
	SC: 'South Carolina',
	SD: 'South Dakota',
	TN: 'Tennessee',
	TX: 'Texas',
	UT: 'Utah',
	VT: 'Vermont',
	VA: 'Virginia',
	WA: 'Washington',
	WV: 'West Virginia',
	WI: 'Wisconsin',
	WY: 'Wyoming'
};

/**
 * The questions, in order. `choices` are { id, title, subtitle, icon }. A question with `kind`
 * other than 'choice' is drawn by the page (the pre-approval amount, home state and city).
 */
export const QUESTIONS = [
	{
		id: 'budget',
		title: 'What’s the most you’d spend on one property?',
		choices: [
			{ id: '200', title: 'Under $200,000', icon: 'billing', max: 200_000 },
			{ id: '350', title: '$200,000 to $350,000', icon: 'billing', max: 350_000 },
			{ id: '500', title: '$350,000 to $500,000', icon: 'billing', max: 500_000 },
			{ id: '750', title: '$500,000 to $750,000', icon: 'billing', max: 750_000 },
			{ id: 'any', title: 'More than $750,000', icon: 'billing', max: Infinity }
		]
	},
	{
		id: 'approved',
		title: 'Are you pre-approved for a loan?',
		choices: [
			{ id: 'yes', title: 'Yes', subtitle: 'Tell us for how much next', icon: 'verify' },
			{ id: 'no', title: 'Not yet', subtitle: 'We can help with that', icon: 'bank' },
			{ id: 'cash', title: 'I’m paying cash', icon: 'billing' }
		]
	},
	{
		id: 'approvedAmount',
		kind: 'amount',
		title: 'About how much are you pre-approved for?',
		when: (a) => a.approved === 'yes'
	},
	{
		id: 'strategy',
		title: 'What’s your strategy?',
		choices: [
			{
				id: 'cashflow',
				title: 'Cash flow',
				subtitle: 'Rent that pays me every month',
				icon: 'billing'
			},
			{
				id: 'growth',
				title: 'Appreciation',
				subtitle: 'Value that grows over time',
				icon: 'growth'
			},
			{ id: 'balanced', title: 'A bit of both', icon: 'scale' },
			{
				id: 'brrrr',
				title: 'BRRRR',
				subtitle: 'Buy, rehab, rent, refinance, repeat',
				icon: 'wrench'
			},
			{ id: 'flip', title: 'Flipping', subtitle: 'Buy, renovate, sell', icon: 'refresh' },
			{
				id: 'househack',
				title: 'House hack',
				subtitle: 'Live in it and rent part out',
				icon: 'house-split'
			},
			{ id: 'str', title: 'Short-term rental', subtitle: 'Airbnb and the like', icon: 'key' }
		]
	},
	{ id: 'home', kind: 'home', title: 'Where do you live now?' },
	{
		id: 'distance',
		title: 'How far from home would you buy?',
		when: (a) => a.strategy !== 'househack',
		choices: [
			{ id: 'near', title: 'Close to home', subtitle: 'Within about 100 miles', icon: 'pin' },
			{ id: 'state', title: 'Anywhere in my state', icon: 'map' },
			{
				id: 'anywhere',
				title: 'Anywhere in the U.S.',
				subtitle: 'I’ll invest out of state',
				icon: 'navigation'
			}
		]
	},
	{
		id: 'safety',
		title: 'How much does a safer area matter to you?',
		// Short-term rentals and flips have their own algorithms (flips already count crime).
		when: (a) => a.strategy !== 'str' && a.strategy !== 'flip',
		choices: [
			{
				id: 'high',
				title: 'A lot',
				subtitle: 'I want low crime, even if returns are lower',
				icon: 'shield'
			},
			{ id: 'some', title: 'Some', icon: 'shield' },
			{ id: 'low', title: 'Not much', subtitle: 'I’ll go where the numbers are', icon: 'shield' }
		]
	},
	{
		id: 'size',
		title: 'What size market do you want?',
		choices: [
			{ id: 'big', title: 'Big metros', subtitle: '500,000 people or more', icon: 'layers' },
			{
				id: 'small',
				title: 'Smaller cities and towns',
				subtitle: 'Under 500,000 people',
				icon: 'home'
			},
			{ id: 'any', title: 'No preference', icon: 'grid' }
		]
	}
];

/** The questions that apply to these answers so far. */
export const questionsFor = (answers) => QUESTIONS.filter((q) => !q.when || q.when(answers));

/** How much each score counts, by strategy. */
const WEIGHTS = {
	cashflow: { cashflow: 0.7, growth: 0.3 },
	growth: { cashflow: 0.25, growth: 0.75 },
	balanced: { cashflow: 0.5, growth: 0.5 },
	brrrr: { cashflow: 0.6, growth: 0.4 },
	househack: { cashflow: 0.5, growth: 0.5 },
	// Short-term rentals stand alone: long-term rent (the Cash flow score) says nothing about them.
	str: { str: 1 },
	flip: { flip: 1 }
};
const SAFETY_WEIGHT = { high: 0.45, some: 0.25, low: 0.08 };

/** The price limit: the lower of the budget and the pre-approval, when there is one. */
export function priceLimit(answers) {
	const budget = QUESTIONS[0].choices.find((c) => c.id === answers.budget)?.max ?? Infinity;
	const approved = answers.approved === 'yes' && Number(answers.approvedAmount) > 0;
	return approved ? Math.min(budget, Number(answers.approvedAmount)) : budget;
}

function miles(a, b) {
	const rad = (d) => (d * Math.PI) / 180;
	const h =
		Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
		Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
	return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export const NEAR_MILES = 120;
/** Smaller places aren't recommended: their numbers swing a lot and they're harder to sell in. */
const MIN_PEOPLE = 50_000;
/** A score a market doesn't have counts as below average, not as missing. */
const MISSING_SCORE = 4;

/** True once any question that narrows the markets has an answer. */
export const hasAnswers = (answers) =>
	['budget', 'strategy', 'distance', 'size', 'homeState'].some((k) => answers?.[k]);

const thousands = (n) => `$${Math.round(n / 1000)}k`;

/**
 * Why a market doesn't fit these answers: [text], empty when it fits. Questions not answered yet
 * don't rule anything out. A market fits when its median home value is within reach (up to 25%
 * over the limit, since investors often buy below the median), it's where they said they'd buy,
 * it's the size they asked for, and it's big enough for us to recommend.
 */
export function misses(m, answers, markets = []) {
	const out = [];
	const limit = priceLimit(answers);
	const price = m.metrics?.median_price;
	if (Number.isFinite(limit) && (!isNum(price) || price > limit * 1.25))
		out.push(
			isNum(price)
				? `Typical home (${thousands(price)}) is over your budget`
				: 'No home value to check against your budget'
		);
	if (answers.size === 'big' && m.tier !== 'primary') out.push('Smaller than a big metro');
	if (answers.size === 'small' && m.tier === 'primary') out.push('A big metro');
	const where = answers.strategy === 'househack' ? 'near' : answers.distance;
	const home = answers.homeMarket && markets.find((x) => x.id === answers.homeMarket);
	if (where === 'state' && answers.homeState && m.state !== answers.homeState)
		out.push(`Outside ${STATES[answers.homeState]}`);
	if (where === 'near') {
		if (home && isNum(home.lat) && isNum(m.lat) && miles(home, m) > NEAR_MILES)
			out.push(`More than ${NEAR_MILES} miles from ${home.name}`);
		else if (!home && answers.homeState && m.state !== answers.homeState)
			out.push(`Outside ${STATES[answers.homeState]}`);
	}
	if (!(m.metrics?.population >= MIN_PEOPLE))
		out.push('Under 50,000 people: too small for us to recommend');
	if (!m.scores?.cashflow && !m.scores?.growth) out.push('Not enough numbers to score');
	return out;
}

/** 0–10: how well a market's scores match the strategy and how much safety matters. */
export function fitScore(m, answers) {
	const w = WEIGHTS[answers.strategy] ?? WEIGHTS.balanced;
	const safetyWeight =
		answers.strategy === 'str' || answers.strategy === 'flip'
			? 0
			: (SAFETY_WEIGHT[answers.safety] ?? SAFETY_WEIGHT.some);
	// Safety only counts once there are crime numbers for the market.
	const parts = [
		...Object.entries(w).map(([k, weight]) => [k, weight * (1 - safetyWeight)]),
		['safety', safetyWeight]
	].filter(([k]) => k !== 'safety' || m.scores?.safety);
	const total = parts.reduce((n, [, weight]) => n + weight, 0);
	const fit =
		parts.reduce((n, [k, weight]) => n + (m.scores?.[k]?.score ?? MISSING_SCORE) * weight, 0) /
		total;
	return Math.round(fit * 10) / 10;
}

/** The markets that fit, best first: [{ market, fit (0–10), reasons: [text] }]. */
export function rank(markets, answers) {
	return markets
		.filter((m) => !misses(m, answers, markets).length)
		.map((m) => ({ market: m, fit: fitScore(m, answers), reasons: reasonsFor(m) }))
		.sort((a, b) => b.fit - a.fit);
}

/** A few short reasons, from the market's own numbers. */
function reasonsFor(m) {
	const x = m.metrics ?? {};
	const out = [];
	if (isNum(x.median_price)) out.push(`Median home value $${Math.round(x.median_price / 1000)}k`);
	if (isNum(x.price_to_rent)) out.push(`Price to rent ${x.price_to_rent.toFixed(1)}`);
	if (isNum(x.job_growth_1y))
		out.push(
			`Jobs ${x.job_growth_1y >= 0 ? '+' : '−'}${Math.abs(x.job_growth_1y).toFixed(1)}% in a year`
		);
	else if (isNum(x.population_growth_1y))
		out.push(
			`Population ${x.population_growth_1y >= 0 ? '+' : '−'}${Math.abs(x.population_growth_1y).toFixed(1)}% in a year`
		);
	if (isNum(x.violent_crime_per_1000))
		out.push(`${x.violent_crime_per_1000.toFixed(1)} violent crimes per 1,000 people`);
	return out;
}

/** One plain line about the answers, for emails to a lender or an agent. */
export function answersSummary(answers) {
	const label = (qid) =>
		QUESTIONS.find((q) => q.id === qid)?.choices?.find((c) => c.id === answers[qid])?.title ?? '';
	const lines = [
		`Budget: ${label('budget')}`,
		`Pre-approved: ${label('approved')}${answers.approved === 'yes' && answers.approvedAmount ? ` (about $${Number(answers.approvedAmount).toLocaleString('en-US')})` : ''}`,
		`Strategy: ${label('strategy')}`,
		answers.homeState ? `Lives in: ${STATES[answers.homeState]}` : ''
	];
	return lines.filter(Boolean);
}

export const STORE_KEY = 'rt-find-my-market';

const placeOf = (m) => (m?.state ? `${m.name}, ${m.state}` : (m?.name ?? ''));

/**
 * The two next steps after a search: a pre-approval email to The One Brokerage and an agent
 * referral email, each with the member's answers and top markets filled in. `top` is the best
 * match (or the market they're looking at).
 */
export function leadLinks(answers, matches = [], top = matches[0]?.market) {
	const lines = answersSummary(answers);
	const names = matches.slice(0, 3).map((x) => placeOf(x.market));
	const body = (intro) =>
		`${intro}\n\n${lines.join('\n')}${names.length ? `\nMarkets I’m looking at: ${names.join('; ')}` : ''}\n\nName:\nPhone:\nBest time to reach me:\n`;
	const mail = (to, subject, intro) =>
		`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body(intro))}`;
	return {
		preapproval: mail(
			ONE_BROKERAGE_INTAKE,
			'Pre-approval request from RealTalk',
			'Hi, I’m researching markets on RealTalk and would like to get pre-approved.'
		),
		agent: mail(
			AGENT_REFERRAL_CONTACT,
			`Agent referral request${top ? `: ${placeOf(top)}` : ''} (RealTalk)`,
			`Hi, I’m researching markets on RealTalk and would like to be connected with an investor-friendly agent${top ? ` in ${placeOf(top)}` : ''}.`
		)
	};
}

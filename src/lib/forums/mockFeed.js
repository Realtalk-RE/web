import { forumFor } from '#lib/calculators/reviewDeal.js';
import {
	SAMPLE_CARDS,
	SAMPLE_DEALS,
	SAMPLE_HOMES,
	sampleDealCard,
	sampleHome,
	sampleReceipt
} from './sampleDeals.js';
import { AUTHOR, DEAL_TALK, HOME_TALK, POLL_TALK, TOPIC_TALK } from './sampleTalk.js';

export const SAMPLES_ON = true;
const HOUR_MS = 3600000;
const BETWEEN_POSTS_MS = 2.7 * HOUR_MS;
export const MOCK_POST_COUNT = 160;

const CITIES = [
	'Phoenix, AZ',
	'Austin, TX',
	'Las Vegas, NV',
	'Indianapolis, IN',
	'Memphis, TN',
	'Cleveland, OH',
	'Tampa, FL',
	'Charlotte, NC',
	'Kansas City, MO',
	'Atlanta, GA',
	'Dallas, TX',
	'Columbus, OH',
	'Birmingham, AL',
	'Jacksonville, FL',
	'Raleigh, NC',
	'St. Louis, MO'
];

const HANDLES = [
	'doorcounter',
	'cashflowkate',
	'brrrr_ben',
	'fixerfran',
	'duplexdan',
	'landlordlee',
	'tenantwhisper',
	'closingday',
	'rehabrita',
	'cap_rate_cal',
	'househackhank',
	'rentrollrosa',
	'sellerfinsam',
	'offmarketomar',
	'stayfullsue',
	'flipfred',
	'passivepaul',
	'inspectorivy',
	'lenderlou',
	'zoningzoe'
];

const TOPICS = {
	'single-family': [
		'Found a 3/2 in {city} listed at ${price}k. Rent comps say ${rent}. Does {rate}% on the loan still cash flow after taxes and a vacancy cushion?',
		'Closed on a single-family in {city} last week. Inspection found a ${repair}k roof. Glad I asked for the credit.',
		'Property taxes in {city} jumped again. Anyone appealing and actually winning?',
		'Is a ${price}k house in {city} too much for a first rental if rent is ${rent}?',
		'My tenant in {city} wants a lease renewal at the same rent. Hold the line or take the easy yes?',
		'What cap rate are you buying single-family at in {city} right now? I keep seeing 5s and wondering who is paying that.',
		'Turned a vacant house in {city} in 9 days. The trick was pre-ordering the flooring.',
		'Insurance on my {city} rental went up ${repair}00 a year. Shopping it around saved me a third.'
	],
	multifamily: [
		'Looking at a fourplex in {city} at ${price}k. Rents are ${rent} a door but two units are below market. Worth the lift?',
		'Anyone self-managing eight doors in {city}? When did you hire a property manager?',
		'Seller of a duplex in {city} will carry paper at {rate}%. Take it or refi in a year?',
		'Utilities are eating my fourplex margin in {city}. Ratio billing worked for me. What did you try?',
		'Value-add on a 12-unit in {city}: how much of the rehab budget goes to the unglamorous stuff like plumbing stacks?',
		'Underwriting a small apartment deal in {city}. What vacancy are you using, 5 or 8?',
		'Got turned down on a multifamily loan in {city} for DSCR. What ratio are lenders actually asking for?',
		'Thinking about a house hack in {city}: live in one unit, rent three. What would you check first?'
	],
	'short-term': [
		'Occupancy in {city} dropped to 58% this month. Lowering the nightly rate or adding amenities, which one worked for you?',
		'Is the new 15.5% host fee changing how you price in {city}? Raising the nightly rate by 15% feels like a trap.',
		'Booking direct from past guests is up for my {city} place. What are you using for the website?',
		'City council in {city} is talking about short-term rental limits. Anyone been through this?',
		'Cleaning fee vs baking it into the rate in {city}. Guests hate the fee, but the data says they still book.',
		'Mid-term rentals for travel nurses in {city} are beating my Airbnb numbers. Anyone else switching?',
		'What is a good revenue number for a 2/1 in {city} before furnishing costs pay off?',
		'Smart lock codes or a lockbox for my {city} property? I had one guest lose a key and it was a mess.'
	],
	fixers: [
		'Gutting a kitchen in {city}. Quote is ${repair}k for cabinets and counters. Does that sound right?',
		'ARV on my {city} flip came in ${price}k under what I projected. Hold it as a rental or take the loss?',
		'Found knob and tube wiring in a {city} fixer. Walk away or reprice the whole deal?',
		'How much do you pad a rehab budget in {city}? I keep going over by 15 percent.',
		'My GC in {city} disappeared with a deposit. Lesson learned: pay on milestones, never up front.',
		'Is a bank-owned house in {city} worth the bidding war? The comps say yes, my gut says no.',
		'Permit delays in {city} are adding weeks. Anyone know a good expediter?',
		'BRRRR math in {city} no longer works at {rate}%. Is the strategy dead or just harder?'
	],
	land: [
		'Eyeing 5 acres outside {city} for ${price}k. Any tips on checking utilities access before offering?',
		'Rezoning a parcel near {city}. Planning commission meets next week. What should I bring?',
		'Is raw land in {city} a good hold if I can pay cash and wait 5 years?',
		'Seller financing on a lot in {city} at {rate}%: reasonable or too steep?',
		'Perc test failed on my {city} lot. Is there a way to salvage this or is it dead?',
		'Subdividing a lot in {city}: how long did the whole process take for you?',
		'Water rights on land near {city} are confusing. Who do you talk to first?',
		'Do you buy land in {city} through an LLC? Thinking about liability and taxes.'
	]
};

const HOME_BODIES = [
	'Example home in {city}. Would you buy this?',
	'Example home in {city}. Numbers are on the card, tear them apart.',
	'Example home in {city}. Thoughts on the rent?',
	'Example home in {city}. What would you offer?'
];

const POLL_BODIES = [
	'Quick poll: a {city} rental that cash flows $200 a month. What would you do?',
	'If rates drop another point, what do you do with your {city} property?'
];

const POLL_OPTIONS = [
	['Buy another', 'Hold', 'Sell'],
	['Refinance', 'Wait', 'Pay it down']
];

const SAMPLE_CYCLE = 12;
const SAMPLE_SLOTS = { 1: 'home', 5: 'card', 7: 'receipt', 9: 'home' };
const RECEIPT_OFFSET = 4;

const CATEGORIES = Object.keys(TOPICS);
const SENTIMENTS = ['', '', 'up', '', 'down', '', 'up'];
const SENTIMENT_LABELS = { up: 'Bull', down: 'Bear' };

const pick = (list, index) => list[index % list.length];

function fill(template, i) {
	const price = 120 + ((i * 37) % 380);
	const rent = (1100 + ((i * 53) % 1800)).toLocaleString('en-US');
	const repair = 4 + ((i * 11) % 28);
	const rate = (6.2 + ((i * 7) % 18) / 10).toFixed(1);
	return template
		.replaceAll('{price}', String(price))
		.replaceAll('{rent}', rent)
		.replaceAll('{repair}', String(repair))
		.replaceAll('{rate}', rate);
}

function sampleFor(i, city, now) {
	const slot = SAMPLE_SLOTS[i % SAMPLE_CYCLE];
	const round = Math.floor(i / SAMPLE_CYCLE);
	if (slot === 'home') {
		const turn = round * 2 + (i % SAMPLE_CYCLE > SAMPLE_CYCLE / 2 ? 1 : 0);
		const date = new Date(now).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
		return {
			category: 'single-family',
			body: pick(HOME_BODIES, turn),
			embed: { kind: 'property', property: sampleHome(pick(SAMPLE_HOMES, turn), date) }
		};
	}
	if (!slot) return null;
	const deal =
		slot === 'card' ? pick(SAMPLE_CARDS, round) : pick(SAMPLE_DEALS, round + RECEIPT_OFFSET);
	return {
		category: forumFor(deal.calculator),
		body: deal.body,
		embed: {
			kind: 'calculation',
			calculation: slot === 'card' ? sampleDealCard(deal, city) : sampleReceipt(deal)
		}
	};
}

function pollFor(i) {
	if (i % 9 !== 5) return null;
	const labels = pick(POLL_OPTIONS, i);
	return {
		id: `mock-poll-${i}`,
		endsAt: new Date(Date.UTC(2026, 0, 1)).toISOString(),
		closed: true,
		myVote: '',
		options: labels.map((label, n) => ({
			id: `mock-poll-${i}-${n}`,
			label,
			votes: 3 + ((i * (n + 3)) % 17)
		}))
	};
}

const slotAt = (now) => Math.floor(now / BETWEEN_POSTS_MS);

const LEAST_REPLIES = 2;

function talkFor(i, { sample, poll, topic, line }) {
	if (!sample && !poll) return pick(TOPIC_TALK[topic], line);
	if (poll) return POLL_TALK;
	const all = sample.embed.kind === 'property' ? HOME_TALK : DEAL_TALK;
	return all.slice(0, LEAST_REPLIES + (i % (all.length - LEAST_REPLIES + 1)));
}

const handleFor = (i) => `${pick(HANDLES, i * 7 + Math.floor(i / HANDLES.length))}${(i % 9) + 1}`;

export function sampleReplies(post, now = Date.now()) {
	const talk = post.talk ?? [];
	const start = Date.parse(post.createdAt);
	const step = (now - start) / (talk.length + 1);
	return talk.map((line, n) => {
		const byAuthor = line.startsWith(AUTHOR);
		return {
			id: `${post.id}-reply-${n + 1}`,
			parentId: post.id,
			articleId: '',
			handle: byAuthor ? post.handle : handleFor(post.slot + 3 + n * 4),
			avatarSrc: '',
			category: post.category,
			cityLabel: '',
			sentiment: '',
			sentimentLabel: '',
			body: byAuthor ? line.slice(AUTHOR.length) : line,
			createdAt: new Date(start + Math.min(step, HOUR_MS / 3) * (n + 1)).toISOString(),
			edited: false,
			likes: (post.slot * 5 + n * 7) % 13,
			bulls: 0,
			bears: 0,
			myReaction: '',
			comments: 0,
			reposts: 0,
			reposted: false,
			shares: 0,
			mine: false,
			embed: null,
			poll: null,
			mock: true
		};
	});
}

function postInSlot(i, now) {
	const topic = pick(CATEGORIES, i);
	const city = pick(CITIES, i * 5 + Math.floor(i / CATEGORIES.length));
	const sample = sampleFor(i, city, now);
	const poll = sample ? null : pollFor(i);
	const category = sample?.category ?? topic;
	const line = Math.floor(i / CATEGORIES.length) + i * 3;
	const source = sample?.body ?? (poll ? pick(POLL_BODIES, i) : pick(TOPICS[topic], line));
	const talk = talkFor(i, { sample, poll, topic, line });
	const body = fill(source.replaceAll('{city}', city.split(',')[0]), i);
	const sentiment = pick(SENTIMENTS, i * 3);
	return {
		id: `mock-${i + 1}`,
		parentId: '',
		articleId: '',
		slot: i,
		handle: handleFor(i),
		avatarSrc: '',
		category,
		cityLabel: city,
		sentiment,
		sentimentLabel: SENTIMENT_LABELS[sentiment] ?? '',
		body,
		createdAt: new Date(i * BETWEEN_POSTS_MS).toISOString(),
		edited: false,
		likes: (i * 13) % 61,
		bulls: sentiment === 'up' ? (i * 3) % 11 : 0,
		bears: sentiment === 'down' ? (i * 3) % 9 : 0,
		myReaction: '',
		comments: talk.length,
		talk,
		reposts: (i * 5) % 9,
		reposted: false,
		shares: (i * 3) % 6,
		views: 40 + ((i * 29) % 900),
		mine: false,
		embed: sample?.embed ?? null,
		poll,
		mock: true
	};
}

export const mockPost = (back, now = Date.now()) => postInSlot(slotAt(now) - back, now);

export function sampleArrival(ahead, now = Date.now()) {
	const slot = slotAt(now) + ahead;
	return {
		...postInSlot(slot, now),
		id: `mock-new-${slot}-${now}`,
		createdAt: new Date(now).toISOString(),
		likes: 0,
		bulls: 0,
		bears: 0,
		comments: 0,
		talk: [],
		reposts: 0,
		shares: 0,
		views: 0
	};
}

export function mockPosts(count = MOCK_POST_COUNT, now = Date.now()) {
	return Array.from({ length: count }, (_, i) => mockPost(i, now));
}

export function withMockPosts(posts, count = MOCK_POST_COUNT, now = Date.now()) {
	const real = posts.filter((p) => !p.parentId && !p.articleId && p.body);
	if (!SAMPLES_ON) return real;
	const seen = new Set(real.map((p) => p.id));
	const filler = mockPosts(count, now).filter((p) => !seen.has(p.id));
	return [...real, ...filler].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

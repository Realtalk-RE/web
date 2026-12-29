import test from 'node:test';
import assert from 'node:assert/strict';

const { fedCountdown, tickerItems, tipsFor, rateLine, RATE_EVERY, TIPS } =
	await import('../../src/lib/ticker/tickerItems.js');
const { featureOn } = await import('../../src/lib/features.js');

const news = Array.from({ length: 6 }, (_, i) => ({
	id: i,
	headline: `Story ${i}`,
	href: `/news/s-${i}`
}));
const rates = [
	{ type: 'dscr', label: 'DSCR', rate: 7.125, points: 0.5, apr: null },
	{ type: 'primary', label: 'Primary residence', rate: 6.5, points: null, apr: 6.62 }
];

test('a One Brokerage rate follows every five items', () => {
	const items = tickerItems({ news, rates, now: 0 });
	const at = items.findIndex((item) => item.id.startsWith('rate-'));
	assert.equal(at, RATE_EVERY);
});

test('rates carry the NMLS number and Equal Housing Opportunity, APR only where it applies', () => {
	assert.match(rateLine(rates[0]), /NMLS #\d+ · Equal Housing Opportunity/);
	assert.match(rateLine(rates[0]), /0\.5 pts/);
	assert.doesNotMatch(rateLine(rates[0]), /APR/);
	assert.match(rateLine(rates[1]), /6\.62% APR/);
});

test('promotions stay at about one in eight items or fewer', () => {
	const items = tickerItems({ news, rates, now: 0 });
	const promos = items.filter((item) => item.id.startsWith('promo-')).length;
	assert.ok(promos <= Math.ceil(items.length / 8));
});

test('negotiation tips show a boxing glove, other tips a speaking head', () => {
	const fight = TIPS.find((t) => t.fight);
	const plain = TIPS.find((t) => !t.fight);
	const all = Array.from({ length: TIPS.length }, (_, d) => tipsFor(d * 86400000, 1)[0]);
	assert.equal(all.find((i) => i.id === `tip-${fight.id}`).emoji, '🥊');
	assert.equal(all.find((i) => i.id === `tip-${plain.id}`).emoji, '🗣️');
});

test('the ticker still runs on tips alone when nothing else loads', () => {
	assert.ok(tickerItems({ now: 0 }).length > 0);
});

test('every item has an emoji, a label and one line', () => {
	for (const item of tickerItems({
		news,
		rates,
		now: 0
	})) {
		assert.ok(item.emoji && item.label && item.text, item.id);
	}
});

test('the pinned Fed countdown counts days and says today on the day', () => {
	assert.equal(fedCountdown({ decision: 'Wed, Jan 27', days: 36 }).text, '36 days');
	assert.equal(fedCountdown({ decision: 'Wed, Jan 27', days: 1 }).text, '1 day');
	assert.equal(fedCountdown({ decision: 'Wed, Jan 27', days: 0 }).text, 'Today');
	assert.equal(fedCountdown(null), null);
});

test('the strip links to the rates page only while that page is on', () => {
	const links = [
		...tickerItems({ news, rates, now: 0 }),
		...TIPS.map((tip) => ({ href: tip.href ?? null }))
	].map((item) => item.href);
	assert.equal(links.includes('/rates'), featureOn('rates'));
});

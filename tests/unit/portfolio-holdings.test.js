import test from 'node:test';
import assert from 'node:assert/strict';
import {
	DEFAULT_PHONE_METRIC,
	PHONE_METRICS,
	RANGES,
	cellOf,
	chartCoverage,
	chartOf,
	coverageNote,
	exclusionNotes,
	headlineOf,
	metricsOf,
	money,
	phoneListOf,
	plainPercent,
	portfolioSeries,
	signed,
	signedPercent,
	snapshotFigures,
	sortHoldings,
	sortNote,
	totalsOf,
	unvaluedNote
} from '../../src/lib/portfolio/holdings.js';

const NOW = Date.parse('2026-12-01T12:00:00Z');
const range = (id) => RANGES.find((r) => r.id === id);

const property = (changes = {}) => ({
	id: 'a',
	name: 'Mesa ranch',
	value: 200_000,
	purchase_price: 150_000,
	loan_balance: 100_000,
	monthly_rent: 2_000,
	monthly_mortgage: 900,
	monthly_expenses: 100,
	history: [],
	...changes
});
const unvalued = (changes = {}) =>
	property({ id: 'u', name: 'Bare lot', value: 0, purchase_price: 0, ...changes });
const points = (...pairs) => pairs.map(([date, value]) => ({ date, value }));
const yearOf = (start, end) =>
	points(['2025-12-01', start], ['2026-06-01', start], ['2026-12-01', end]);
const figure = (figures, label) => figures.find((f) => f.label === label)?.value;

test('negative money keeps its minus sign', () => {
	assert.equal(money(-80_000), '−$80,000');
	assert.equal(signed(-80_000), '−$80,000');
	assert.equal(signed(80_000), '+$80,000');
});

test('zero and rounding to zero carry no sign', () => {
	assert.equal(money(0), '$0');
	assert.equal(money(-0.4), '$0');
	assert.equal(signed(0), '$0');
	assert.equal(signed(-0.4), '$0');
	assert.equal(signedPercent(0), '0.0%');
	assert.equal(signedPercent(-0.01), '0.0%');
	assert.equal(plainPercent(-0.01), '0.0%');
	assert.equal(plainPercent(-3.2), '−3.2%');
});

test('an underwater loan shows negative equity everywhere', () => {
	const metrics = metricsOf(property({ value: 200_000, loan_balance: 260_000 }), NOW);
	assert.equal(metrics.equity, -60_000);
	assert.deepEqual(cellOf('money', metrics.equity), { text: '−$60,000', tone: undefined });
	assert.equal(figure(snapshotFigures(metrics), 'Equity'), '−$60,000');
});

test('an unknown value is unknown, not zero', () => {
	const metrics = metricsOf(unvalued(), NOW);
	assert.equal(metrics.value, null);
	assert.equal(metrics.equity, null);
	assert.equal(metrics.cap, null);
	assert.equal(figure(snapshotFigures(metrics), 'Value'), '—');
	assert.equal(figure(snapshotFigures(metrics), 'Equity'), '—');
	assert.equal(figure(snapshotFigures(metrics), 'Cap rate'), undefined);
});

test('a history without a current value gives no yearly change', () => {
	const metrics = metricsOf(unvalued({ history: yearOf(100, 200) }), NOW);
	assert.equal(metrics.yr, null);
	assert.equal(metrics.yrPct, null);
});

test('value and equity totals leave out properties with no value', () => {
	const totals = totalsOf([property(), unvalued({ loan_balance: 40_000 })], NOW);
	assert.equal(totals.value, 200_000);
	assert.equal(totals.equity, 100_000);
	assert.equal(totals.loan, 140_000);
	assert.equal(totals.missing.value, 1);
});

test('total cap rate leaves out the income of properties with no value', () => {
	const valued = property();
	const alone = totalsOf([valued], NOW).cap;
	const mixed = totalsOf([valued, unvalued({ monthly_rent: 50_000 })], NOW).cap;
	assert.equal(alone, ((1_900 * 12) / 200_000) * 100);
	assert.equal(mixed, alone);
});

test('totals with no valued property are unknown', () => {
	const totals = totalsOf([unvalued()], NOW);
	assert.equal(totals.value, null);
	assert.equal(totals.equity, null);
	assert.equal(totals.cap, null);
	assert.equal(figure(snapshotFigures(totals), 'Value'), '—');
});

test('totals of no properties do not invent a value', () => {
	const totals = totalsOf([], NOW);
	assert.equal(totals.value, null);
	assert.equal(totals.cashFlow, 0);
	assert.equal(unvaluedNote([]), null);
});

test('one property with no value is named in the note', () => {
	assert.deepEqual(unvaluedNote([property(), unvalued()]), {
		id: 'u',
		name: 'Bare lot',
		text: 'Bare lot has no value. Value, equity and cap rate totals leave it out.'
	});
});

test('several properties with no value are counted in the note', () => {
	const many = Array.from({ length: 21 }, (_, i) => unvalued({ id: `u${i}` }));
	const note = unvaluedNote([property(), ...many]);
	assert.equal(note.id, 'u0');
	assert.equal(
		note.text,
		'21 properties have no value. Value, equity and cap rate totals leave them out.'
	);
});

test('a single property with no value does not talk about totals', () => {
	assert.equal(
		unvaluedNote([unvalued()]).text,
		'Bare lot has no value. Add one to see its value, equity and cap rate.'
	);
});

test('gain, yearly change and cash-on-cash say how many they leave out', () => {
	const totals = totalsOf(
		[property({ history: yearOf(180_000, 200_000) }), property({ id: 'b', purchase_price: 0 })],
		NOW
	);
	assert.deepEqual(exclusionNotes(totals, ['gain', 'yr', 'coc']), [
		'Gain and You paid leave out 1 property with no purchase price or value.',
		'1Y change leaves out 1 property without a year of value history.',
		'Cash-on-cash leaves out 1 property with no cash left in or no purchase price.'
	]);
	assert.deepEqual(exclusionNotes(totals, ['yr']).length, 1);
});

test('nothing is reported as left out when a total covers everything or shows nothing', () => {
	const complete = totalsOf([property({ history: yearOf(180_000, 200_000) })], NOW);
	assert.deepEqual(exclusionNotes(complete, ['gain', 'yr', 'coc']), []);
	const empty = totalsOf([unvalued(), unvalued({ id: 'v' })], NOW);
	assert.deepEqual(exclusionNotes(empty, ['gain', 'yr', 'coc']), []);
});

test('the headline says when gain covers only some properties', () => {
	const partial = totalsOf([property(), property({ id: 'b', purchase_price: 0 })], NOW);
	assert.equal(
		headlineOf(partial).text,
		'+$50,000 (+33.3%) since you bought, on 1 of 2 properties'
	);
	const none = totalsOf([property({ purchase_price: 0 })], NOW);
	assert.deepEqual(headlineOf(none), { text: '+$1,000 a month', up: true });
	const flat = totalsOf([property({ purchase_price: 200_000 })], NOW);
	assert.deepEqual(headlineOf(flat), { text: '$0 (0.0%) since you bought', up: false });
});

test('the chart leaves out properties without history and says so', () => {
	const chart = chartCoverage(
		[property({ history: yearOf(100, 200) }), property({ id: 'b' })],
		range('1Y'),
		NOW
	);
	assert.deepEqual([chart.covered, chart.total], [1, 2]);
	assert.equal(coverageNote(chart), 'Chart covers 1 of 2 properties');
});

test('a later starting history is left out of ranges it does not cover', () => {
	const old = property({ history: yearOf(100_000, 120_000) });
	const recent = property({
		id: 'b',
		history: points(['2026-10-01', 500_000], ['2026-12-01', 510_000])
	});
	const year = chartCoverage([old, recent], range('1Y'), NOW);
	assert.equal(year.covered, 1);
	assert.deepEqual(
		year.series.map((p) => p.value),
		[100_000, 100_000, 120_000]
	);
	const month = chartCoverage([old, recent], range('1M'), NOW);
	assert.equal(month.covered, 2);
	assert.equal(month.series[0].value, 600_000);
	assert.equal(month.series.at(-1).value, 630_000);
	assert.equal(coverageNote(month), '');
});

test('the all range starts where every covered history exists', () => {
	const longest = property({
		history: points(['2022-01-01', 50], ['2025-01-01', 80], ['2026-12-01', 100])
	});
	const shorter = property({ id: 'b', history: yearOf(10, 20) });
	const recent = property({ id: 'c', history: points(['2026-11-01', 999], ['2026-12-01', 999]) });
	const all = chartCoverage([longest, shorter, recent], range('ALL'), NOW);
	assert.equal(all.covered, 2);
	assert.deepEqual(all.series[0], { date: '2025-12-01', value: 90 });
	assert.equal(all.series.at(-1).value, 120);
});

test('when no history covers the range, the chart starts where all of them exist', () => {
	const a = property({
		history: points(['2026-09-01', 10], ['2026-11-01', 11], ['2026-12-01', 12])
	});
	const b = property({ id: 'b', history: points(['2026-11-01', 100], ['2026-12-01', 101]) });
	const year = chartCoverage([a, b], range('1Y'), NOW);
	assert.equal(year.covered, 2);
	assert.deepEqual(
		year.series.map((p) => p.value),
		[111, 113]
	);
});

test('a single history point cannot be charted', () => {
	const fresh = property({ history: points(['2026-12-01', 10]) });
	const chart = chartCoverage([fresh], range('1Y'), NOW);
	assert.equal(chart.covered, 0);
	assert.equal(chartOf(chart.series), null);
});

test('the combined series never counts a later history as zero', () => {
	const series = portfolioSeries([
		property({ history: points(['2026-01-01', 10], ['2026-12-01', 20]) }),
		property({ id: 'b', history: points(['2026-06-01', 100], ['2026-12-01', 100]) })
	]);
	assert.deepEqual(series, [
		{ date: '2026-06-01', value: 110 },
		{ date: '2026-12-01', value: 120 }
	]);
});

test('the total trend line is hidden unless it covers every property', () => {
	const tracked = property({ history: yearOf(100, 200) });
	assert.ok(totalsOf([tracked], NOW).trend);
	assert.equal(totalsOf([tracked, property({ id: 'b' })], NOW).trend, null);
});

test('chart ticks stay unique for flat, tiny and short series', () => {
	const flat = chartOf(points(['2026-11-01', 100_000], ['2026-12-01', 100_000]));
	const tiny = chartOf(points(['2026-11-30', 5], ['2026-12-01', 6]));
	const sameMonth = chartOf(points(['2026-12-01', 5], ['2026-12-02', 9]));
	for (const chart of [flat, tiny, sameMonth]) {
		assert.equal(new Set(chart.yTicks).size, chart.yTicks.length);
		assert.equal(new Set(chart.xTicks).size, chart.xTicks.length);
		assert.ok(chart.max > chart.min);
	}
	assert.deepEqual(flat.xTicks, ['Nov 2026', 'Dec 2026']);
	assert.deepEqual(sameMonth.xTicks, ['Dec 1, 2026', 'Dec 2, 2026']);
});

const holding = (title, changes) => {
	const source = property({ name: title, ...changes });
	return {
		id: title,
		title,
		sub: 'Mesa · 1 door',
		image: '',
		href: '#',
		metrics: metricsOf(source, NOW)
	};
};
const list = [
	holding('Low', { monthly_rent: 500, value: 900_000 }),
	holding('Unknown', { monthly_rent: 3_000, value: 0 }),
	holding('Underwater', { monthly_rent: 2_000, value: 100_000, loan_balance: 150_000 })
];

test('the phone list defaults to cash flow, highest first', () => {
	assert.equal(DEFAULT_PHONE_METRIC, 'cashFlow');
	const phone = phoneListOf(list, DEFAULT_PHONE_METRIC);
	assert.deepEqual(
		phone.rows.map((r) => r.title),
		['Unknown', 'Underwater', 'Low']
	);
	assert.equal(phone.note, 'Sorted by cash flow, high to low');
	assert.equal(phone.rows[0].detail, '+$2,000/mo');
	assert.equal(phone.rows[0].value, '—');
});

test('the phone list sorts by the metric it shows, unknowns last', () => {
	const phone = phoneListOf(list, 'equity');
	assert.deepEqual(
		phone.rows.map((r) => r.title),
		['Low', 'Underwater', 'Unknown']
	);
	assert.deepEqual(
		phone.rows.map((r) => r.detail),
		['$800,000', '−$50,000', '—']
	);
	assert.equal(phone.note, 'Sorted by equity, high to low');
});

test('every phone metric has a note that names it', () => {
	assert.deepEqual(
		PHONE_METRICS.map((m) => phoneListOf(list, m.id).note),
		[
			'Sorted by 1Y change, high to low',
			'Sorted by cash flow, high to low',
			'Sorted by equity, high to low'
		]
	);
});

test('ties and unknowns sort by name whatever the input order', () => {
	const unknowns = [holding('B', { value: 0 }), holding('A', { value: 0 })];
	for (const input of [unknowns, [...unknowns].reverse()]) {
		assert.deepEqual(
			sortHoldings(input, { key: 'equity', dir: 'desc' }).map((h) => h.title),
			['A', 'B']
		);
	}
});

test('the table note names the sorted column and direction', () => {
	assert.equal(sortNote('overview', { key: 'value', dir: 'desc' }), 'Sorted by Value, high to low');
	assert.equal(
		sortNote('cashflow', { key: 'rent', dir: 'asc' }),
		'Sorted by Rent / mo, low to high'
	);
	assert.equal(sortNote('overview', { key: 'title', dir: 'asc' }), 'Sorted by property, A to Z');
	assert.equal(sortNote('overview', { key: 'title', dir: 'desc' }), 'Sorted by property, Z to A');
});

test('a single property headline needs no coverage counts', () => {
	assert.deepEqual(headlineOf(metricsOf(property(), NOW)), {
		text: '+$50,000 (+33.3%) since you bought',
		up: true
	});
});

test('chart value labels shorten from six figures so they fit beside the line', () => {
	const ticks = (low, high) => chartOf(points(['2026-11-01', low], ['2026-12-01', high])).yTicks;
	assert.deepEqual(ticks(900_000_000, 987_654_321), ['$987.7M', '$943.8M', '$900M']);
	assert.deepEqual(ticks(180_000, 231_429), ['$231.4K', '$205.7K', '$180K']);
	assert.deepEqual(ticks(5_000_000, 5_000_004), ['$5,000,004', '$5,000,002', '$5,000,000']);
	assert.deepEqual(ticks(80_000, 90_000), ['$90,000', '$85,000', '$80,000']);
});

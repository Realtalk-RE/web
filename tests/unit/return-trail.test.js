import test from 'node:test';
import assert from 'node:assert/strict';
import { follow, placeName, returnFor } from '../../src/lib/returnTo/trail.js';

const at = (path) => new URL(path, 'https://site.test');
const go = (trail, from, to, more) => follow(trail, { from: at(from), to: at(to), ...more });

test('the calculator offers the way back to the Deal funnel, and keeps it between calculators', () => {
	let trail = go([], '/deals/stage/analyze', '/analyze/cash-flow?rent=2000');
	assert.deepEqual(returnFor(trail, '/analyze/cash-flow'), {
		href: '/deals/stage/analyze',
		label: 'Deal funnel',
		area: 'analyze'
	});
	trail = go(trail, '/analyze/cash-flow', '/analyze/max-offer');
	assert.equal(returnFor(trail, '/analyze/max-offer').label, 'Deal funnel');
	trail = go(trail, '/analyze/max-offer', '/deals/stage/analyze');
	assert.equal(returnFor(trail, '/deals/stage/analyze'), null);
});

test('each stop returns to the one before it, and the browser back button agrees', () => {
	let trail = go([], '/deals', '/analyze/cash-flow');
	trail = go(trail, '/analyze/cash-flow?price=1', '/estimators/arv');
	assert.equal(returnFor(trail, '/estimators/arv').href, '/analyze/cash-flow?price=1');
	trail = go(trail, '/estimators/arv', '/analyze/cash-flow?price=2', { type: 'popstate' });
	assert.equal(returnFor(trail, '/analyze/cash-flow').label, 'Deal funnel');
});

test('sign in is never a place to return to, and pages are named', () => {
	assert.deepEqual(go([], '/auth', '/deals'), []);
	assert.equal(placeName('/watchlist'), 'Watchlist');
	assert.equal(placeName('/'), 'Feed');
	assert.equal(placeName('/me/profile'), 'your profile');
	assert.equal(placeName('/membership'), 'RealTalk Plus');
});

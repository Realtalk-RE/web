import test from 'node:test';
import assert from 'node:assert/strict';
import { fromServer, planSync, toServer } from '../../src/lib/memberSync.js';

const empty = { role: '', strategies: [], cities: [] };

test('server answers are mapped to the local shape', () => {
	assert.deepEqual(fromServer({ role: 'agent', strategies: ['flip'], market_ids: ['austin-tx'] }), {
		role: 'agent',
		strategies: ['flip'],
		cities: ['austin-tx']
	});
});

test('a bad server body becomes empty answers', () => {
	assert.deepEqual(fromServer(null), empty);
	assert.deepEqual(fromServer({ role: 4, strategies: 'x', market_ids: {} }), empty);
});

test('local answers are sent with the server field names', () => {
	assert.deepEqual(toServer({ role: 'new', strategies: ['brrrr'], cities: ['phoenix-az'] }), {
		role: 'new',
		strategies: ['brrrr'],
		market_ids: ['phoenix-az']
	});
});

test('saved server answers win over what is on this device', () => {
	const server = { role: 'agent', strategies: [], cities: [] };
	const local = { role: 'new', strategies: ['flip'], cities: [] };
	assert.deepEqual(planSync(server, local), { adopt: server, push: false });
});

test('answers given before signing in are sent up when the server has none', () => {
	const local = { role: 'new', strategies: [], cities: ['austin-tx'] };
	assert.deepEqual(planSync(empty, local), { adopt: null, push: true });
});

test('nothing happens when both sides are empty', () => {
	assert.deepEqual(planSync(empty, empty), { adopt: null, push: false });
});

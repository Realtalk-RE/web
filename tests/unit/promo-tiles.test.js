import test from 'node:test';
import assert from 'node:assert/strict';

const { promoTiles, getawayTile, guideOfTheWeek, ROTATING_GUIDES } =
	await import('../../src/lib/home/promoTiles.js');
const { buildColumns } = await import('../../src/lib/home/feedChapters.js');

const WEEK = 7 * 24 * 60 * 60 * 1000;

test('the feed gets a Greene Pill, loan consult, Mastermind, Spartan League and free guide tile', () => {
	const tiles = promoTiles(0);
	for (const key of [
		'greenePill',
		'loanConsult',
		'mastermind',
		'spartan',
		'guide',
		'askDavid',
		'btcf',
		'management'
	])
		assert.equal(tiles[key]?.kind, 'promo', key);
	assert.equal(tiles.books.kind, 'books');
	assert.match(tiles.greenePill.data.cta.label, /Follow/);
	assert.equal(tiles.greenePill.data.image, '/brand/greene-pill.jpg');
});

test('tiles for David’s companies carry the ownership note', () => {
	assert.match(promoTiles(0).loanConsult.data.note, /A David Greene company/);
	assert.match(promoTiles(0).loanConsult.data.note, /NMLS/);
	assert.match(getawayTile().data.note, /A David Greene company/);
	assert.match(getawayTile().data.label, /Coast to Coast/);
	assert.match(promoTiles(0).management.data.note, /A David Greene company/);
});

test('the free guide tile rotates through the four guides week by week', () => {
	const seen = new Set(
		Array.from({ length: ROTATING_GUIDES.length }, (_, i) => guideOfTheWeek(i * WEEK).id)
	);
	assert.equal(seen.size, ROTATING_GUIDES.length);
});

test('every tile lands somewhere in the feed columns', () => {
	const columns = buildColumns({ ...promoTiles(0), property: getawayTile() });
	const keys = columns.flat().map((item) => item.key);
	for (const id of [
		'greene-pill',
		'loan-consult',
		'mastermind',
		'spartan-league',
		'getaway',
		'ask-david',
		'better-than-cash-flow',
		'getaway-management'
	])
		assert.ok(keys.includes(`promo:${id}`), id);
	assert.ok(keys.includes('books:davids-books'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
	BRAND_LOGO,
	LOGO_SHOWS,
	SHOWS,
	episodesNamed,
	logoShow
} from '../../src/lib/podcasts/showLogos.js';

test('every show in the logo row has its picture', () => {
	assert.ok(LOGO_SHOWS.length > 0);
	for (const show of LOGO_SHOWS) assert.ok(existsSync(`static${show.logo}`), show.name);
});

test('a show finds its own episodes by title', () => {
	const episodes = [
		{ title: 'SEEING GREENE I WITH JORDAN MOORHEAD' },
		{ title: 'The CRE Show: Office to apartments' },
		{ title: 'Mortgage Monday I Commercial Real Estate' }
	];
	assert.deepEqual(episodesNamed(logoShow('seeing-greene'), episodes), [episodes[0]]);
	assert.deepEqual(episodesNamed(logoShow('the-cre-show'), episodes), [episodes[1]]);
	assert.deepEqual(episodesNamed(logoShow('real-talking'), episodes), []);
	assert.equal(logoShow('all'), null);
});

test('Real Talking comes first and the Real Talk Real Estate logo sits outside the lineup', () => {
	assert.equal(LOGO_SHOWS[0].id, 'real-talking');
	assert.equal(SHOWS[0].id, 'real-talking');
	assert.equal(BRAND_LOGO.id, 'real-talk-real-estate');
	assert.ok(!LOGO_SHOWS.includes(BRAND_LOGO));
	assert.ok(existsSync(`static${BRAND_LOGO.logo}`));
});

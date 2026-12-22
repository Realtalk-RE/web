import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { LOGO_SHOWS, episodesNamed, logoShow } from '../../src/lib/podcasts/showLogos.js';

test('every show in the logo row has its picture', () => {
	assert.equal(LOGO_SHOWS.length, 9);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { menuTiles } from '../../src/lib/nav.js';

test('every menu tile goes somewhere different and has its picture', () => {
	const tiles = menuTiles({ feedback: '/feedback', editor: true });
	assert.equal(new Set(tiles.map((tile) => tile.href)).size, tiles.length);
	for (const tile of tiles) assert.ok(existsSync(`static${tile.art}`), tile.label);
});

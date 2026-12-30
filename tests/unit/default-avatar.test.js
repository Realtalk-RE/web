import { test } from 'node:test';
import assert from 'node:assert/strict';

const {
	DEFAULT_AVATAR_COMBINATIONS,
	DEFAULT_AVATAR_PHOTOS,
	defaultAvatarIndex,
	defaultAvatarPhoto
} = await import('../../src/lib/components/Avatar/defaultAvatar.js');

test('every saved avatar number shows a photo from the list', () => {
	assert.equal(new Set(DEFAULT_AVATAR_PHOTOS).size, DEFAULT_AVATAR_PHOTOS.length);
	for (let index = 0; index < DEFAULT_AVATAR_COMBINATIONS; index += 1) {
		const url = new URL(defaultAvatarPhoto(index));
		assert.equal(url.hostname, 'images.unsplash.com');
		assert.ok(DEFAULT_AVATAR_PHOTOS.includes(url.pathname.replace('/photo-', '')));
	}
});

test('a member keeps the same photo and it is sharp at every size', () => {
	const index = defaultAvatarIndex('dana_flips');
	assert.equal(defaultAvatarIndex('dana_flips'), index);
	assert.match(defaultAvatarPhoto(index, 40), /w=96&h=96$/);
	assert.match(defaultAvatarPhoto(index, 134), /w=288&h=288$/);
});

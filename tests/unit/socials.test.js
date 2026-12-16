import test from 'node:test';
import assert from 'node:assert/strict';
import {
	SOCIAL_LINK_LIMIT,
	isValidSocialLink,
	normaliseSocialLink,
	socialLinkProblem,
	socialLinks
} from '../../src/lib/forums/socials.js';

test('a typed address gets https and stray spaces are dropped', () => {
	assert.equal(normaliseSocialLink('  instagram.com/dana  '), 'https://instagram.com/dana');
	assert.equal(normaliseSocialLink('http://x.com/dana'), 'https://x.com/dana');
	assert.equal(normaliseSocialLink('https://youtu.be/abc'), 'https://youtu.be/abc');
	assert.equal(normaliseSocialLink('example.com:8080/me'), 'https://example.com:8080/me');
	assert.equal(normaliseSocialLink('   '), '');
	assert.equal(normaliseSocialLink(undefined), '');
});

test('a link must sit on its own network over https', () => {
	assert.equal(isValidSocialLink('instagram', 'https://www.instagram.com/dana'), true);
	assert.equal(isValidSocialLink('x', 'https://twitter.com/dana'), true);
	assert.equal(isValidSocialLink('youtube', 'https://youtu.be/abc'), true);
	assert.equal(isValidSocialLink('instagram', ''), true);
	assert.equal(isValidSocialLink('instagram', 'https://twitter.com/dana'), false);
	assert.equal(isValidSocialLink('instagram', 'https://notinstagram.com/dana'), false);
	assert.equal(isValidSocialLink('instagram', 'https://instagram.com.evil.example/'), false);
	assert.equal(isValidSocialLink('instagram', 'https://instagram.com@evil.example/'), false);
	assert.equal(isValidSocialLink('instagram', 'http://instagram.com/dana'), false);
	assert.equal(isValidSocialLink('linkedin', 'javascript:alert(1)'), false);
	assert.equal(isValidSocialLink('x', 'https://x.com/da na'), false);
});

test('a website can be any https host and links stop at the length limit', () => {
	assert.equal(isValidSocialLink('website', 'https://danamorales.example/about'), true);
	assert.equal(isValidSocialLink('website', 'https://localhost'), false);
	assert.equal(isValidSocialLink('website', 'http://danamorales.example'), false);
	const long = `https://danamorales.example/${'a'.repeat(SOCIAL_LINK_LIMIT)}`;
	assert.equal(isValidSocialLink('website', long), false);
});

test('a bad link explains which network it should be on', () => {
	assert.equal(socialLinkProblem('x', 'https://x.com/dana'), '');
	assert.equal(
		socialLinkProblem('x', 'https://example.com'),
		'X must be a link on x.com or twitter.com.'
	);
	assert.equal(socialLinkProblem('website', 'nope'), 'Website must be a full https web address.');
});

test('only links that exist and pass the check are shown, in a fixed order', () => {
	const profile = {
		website: 'https://danamorales.example',
		instagram: 'https://instagram.com/dana',
		linkedin: '',
		youtube: 'javascript:alert(1)'
	};
	assert.deepEqual(socialLinks(profile), [
		{ id: 'instagram', label: 'Instagram', href: 'https://instagram.com/dana' },
		{ id: 'website', label: 'Website', href: 'https://danamorales.example' }
	]);
	assert.deepEqual(socialLinks({}), []);
	assert.deepEqual(socialLinks(null), []);
});

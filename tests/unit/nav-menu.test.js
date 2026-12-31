import { test } from 'node:test';
import assert from 'node:assert/strict';
import { featureOn } from '../../src/lib/features.js';
import {
	ADMIN_MAP,
	DEAL_STAGES,
	FUNNEL_TABS,
	MENU,
	MENU_EXTRAS,
	SECTIONS,
	SITE_MAP,
	MAP_TABS,
	activeSection
} from '../../src/lib/nav.js';

test('the menu skips Feed, and keeps the other tabs in tab order', () => {
	assert.deepEqual(
		MENU.map((group) => group.id),
		[
			'people',
			'forums',
			'analyze',
			'estimators',
			'doors',
			'map',
			'learn',
			'podcasts',
			'blog',
			'events',
			'macro'
		]
	);
	for (const group of MENU) assert.ok(group.items.length, group.label);
});

test('Deal funnel holds the pipeline, its stages, My doors and Support services', () => {
	const funnel = MENU.find((group) => group.id === 'doors');
	const labels = funnel.items.map((item) => item.label);
	assert.ok(labels.indexOf('My pipeline') < labels.indexOf('Support services'));
	assert.ok(labels.indexOf('My pipeline') < labels.indexOf('My doors'));
	assert.ok(labels.indexOf('My doors') < labels.indexOf('Support services'));
	for (const stage of DEAL_STAGES) {
		assert.ok(funnel.items.some((item) => item.href === `/deals/stage/${stage.id}` && item.step));
	}
	assert.deepEqual(
		DEAL_STAGES.map((stage) => stage.label),
		['Analyze', 'Offer', 'Escrow', 'Post closing']
	);
});

test('the Deal funnel pages share their tabs, My doors opens the homes and Watchlist opens its page', () => {
	assert.deepEqual(
		FUNNEL_TABS.map((tab) => [tab.label, tab.href]),
		[
			['My pipeline', '/deals'],
			['My doors', '/portfolio'],
			['Support services', '/services'],
			['Watchlist', '/watchlist']
		]
	);
	for (const tab of FUNNEL_TABS) {
		assert.ok(tab.icon, tab.label);
	}
	assert.equal(SECTIONS.find((section) => section.id === 'doors').href, '/deals');
});

test('today’s rates show with the other pages only once they are switched on', () => {
	const map = MENU.find((group) => group.id === 'map');
	assert.ok(!map.items.some((item) => item.href === '/rates'));
	assert.equal(
		MENU_EXTRAS.some((item) => item.href === '/rates'),
		featureOn('rates')
	);
});

test('Map lists Markets, and My doors opens in the Deal funnel, not as a main tab', () => {
	const map = MENU.find((group) => group.id === 'map');
	assert.ok(map.items.some((item) => item.label === 'Markets' && item.href === '/map/markets'));
	assert.equal(SECTIONS.find((section) => section.id === 'doors').label, 'Deal funnel');
	assert.ok(!SECTIONS.some((section) => section.label === 'My doors'));
	const funnel = MENU.find((group) => group.id === 'doors');
	assert.equal(funnel.items.find((item) => item.label === 'My doors').href, '/portfolio');
});

test('Track is now the Watchlist tab', () => {
	assert.ok(!SECTIONS.some((section) => section.label === 'Track'));
	assert.equal(SECTIONS.find((section) => section.id === 'watchlist').href, '/watchlist');
	assert.equal(activeSection('/watchlist'), 'watchlist');
});

test('no link shows twice in the menu', () => {
	const hrefs = [...MENU.flatMap((group) => group.items), ...MENU_EXTRAS].map((item) => item.href);
	assert.equal(new Set(hrefs).size, hrefs.length);
});

test('the header tabs are pages, with no Menu tab', () => {
	assert.ok(SECTIONS.every((section) => section.href && section.label !== 'Menu'));
});

test('the pipeline and My doors open under Deal funnel', () => {
	assert.ok(!SECTIONS.some((section) => section.id === 'deals'));
	assert.equal(activeSection('/deals'), 'doors');
	assert.equal(activeSection('/portfolio'), 'doors');
	assert.equal(activeSection('/me/profile'), '');
});

test('Site map is a link beside the search bar, not a tab', () => {
	assert.equal(SITE_MAP.label, 'Site map');
	assert.equal(SITE_MAP.href, '/site-map');
	assert.ok(!SECTIONS.some((section) => section.href === '/site-map'));
	assert.ok(!MENU.some((group) => group.href === '/site-map'));
});

test('the admin site map stays out of the lists everyone sees', () => {
	const shared = [...MENU.flatMap((group) => group.items), ...MENU_EXTRAS];
	assert.equal(ADMIN_MAP.href, '/admin');
	assert.ok(!shared.some((item) => item.href === ADMIN_MAP.href));
});

test('Map has its own tabs, with Markets first and Map second', () => {
	assert.deepEqual(
		MAP_TABS.map((tab) => tab.label),
		['Markets', 'Map', 'Compare', 'RealTalk Recommends']
	);
	assert.equal(MAP_TABS[0].href, '/map/markets');
	assert.equal(SECTIONS.find((section) => section.id === 'map').href, '/map/markets');
	for (const tab of MAP_TABS) assert.equal(activeSection(tab.href), 'map');
});

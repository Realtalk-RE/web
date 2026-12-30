import { test } from 'node:test';
import assert from 'node:assert/strict';
import { featureOn } from '../../src/lib/features.js';
import {
	ADMIN_MAP,
	DEAL_STAGES,
	FUNNEL_TABS,
	MENU,
	MENU_EXTRAS,
	MENU_TAB,
	SECTIONS,
	SITE_MAP,
	MAP_TABS,
	activeSection,
	currentMenuHref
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
			'events',
			'macro'
		]
	);
	for (const group of MENU) assert.ok(group.items.length, group.label);
});

test('Deal funnel holds the pipeline, its stages, My doors and Support services', () => {
	const funnel = MENU.find((group) => group.id === 'doors');
	const labels = funnel.items.map((item) => item.label);
	assert.ok(labels.indexOf('Deal pipeline') < labels.indexOf('Support services'));
	assert.ok(labels.indexOf('Deal pipeline') < labels.indexOf('My doors'));
	assert.ok(labels.indexOf('My doors') < labels.indexOf('Support services'));
	for (const stage of DEAL_STAGES) {
		assert.ok(funnel.items.some((item) => item.href === `/deals/stage/${stage.id}` && item.step));
	}
	assert.deepEqual(
		DEAL_STAGES.map((stage) => stage.label),
		['Analyze', 'Offer', 'Escrow', 'Post closing']
	);
});

test('the Deal funnel pages share their tabs, My doors opens the profile and Watchlist opens Track', () => {
	assert.deepEqual(
		FUNNEL_TABS.map((tab) => [tab.label, tab.href]),
		[
			['Deal pipeline', '/deals'],
			['My doors', '/me/profile?tab=doors'],
			['Support services', '/services'],
			['Watchlist', '/track']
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

test('Map lists Markets, and My doors opens in the profile, not as a main tab', () => {
	const map = MENU.find((group) => group.id === 'map');
	assert.ok(map.items.some((item) => item.label === 'Markets' && item.href === '/map/markets'));
	assert.equal(SECTIONS.find((section) => section.id === 'doors').label, 'Deal funnel');
	assert.ok(!SECTIONS.some((section) => section.label === 'My doors'));
	const funnel = MENU.find((group) => group.id === 'doors');
	assert.equal(
		funnel.items.find((item) => item.label === 'My doors').href,
		'/me/profile?tab=doors'
	);
});

test('no link shows twice in the menu', () => {
	const hrefs = [...MENU.flatMap((group) => group.items), ...MENU_EXTRAS].map((item) => item.href);
	assert.equal(new Set(hrefs).size, hrefs.length);
});

test('the Menu tab opens a slide-out drawer instead of a page', () => {
	assert.equal(MENU_TAB.menu, true);
	assert.equal(MENU_TAB.label, 'Menu');
});

test('the pipeline opens under Deal funnel and My doors under the profile', () => {
	assert.ok(!SECTIONS.some((section) => section.id === 'deals'));
	assert.equal(activeSection('/deals'), 'doors');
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

test('the menu selects the one link that best matches the address', () => {
	const selected = (path) => currentMenuHref(new URL(path, 'https://example.test'));
	assert.equal(selected('/analyze/cash-flow'), '/analyze/cash-flow');
	assert.equal(selected('/analyze/cash-flow?method=brrrr'), '/analyze/cash-flow?method=brrrr');
	assert.equal(selected('/deals'), '/deals');
	assert.equal(selected('/people?city=Austin%2C+TX'), '/people');
	assert.equal(selected('/people?show=lender'), '/people?show=lender');
	assert.equal(selected('/events?city=Austin%2C+TX'), '/events');
	assert.equal(selected('/events?show=near'), '/events?show=near');
	assert.equal(selected('/people?near=me'), '/people?near=me');
	assert.equal(selected('/deals/stage/offer'), '/deals/stage/offer');
	assert.equal(selected('/map/markets/compare'), '/map/markets/compare');
	assert.equal(selected('/markets/AUS'), '/markets');
	assert.equal(selected('/guides'), '/guides');
	assert.equal(selected('/site-map'), '/site-map');
	assert.equal(selected('/admin'), '/admin');
	assert.equal(selected('/map'), '/map');
	assert.equal(selected('/'), '');
});

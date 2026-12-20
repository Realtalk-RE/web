import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const {
	BOARD,
	CHECKLISTS,
	NEXT_STAGE,
	addLink,
	addSub,
	clearPassedDeals,
	dropDeal,
	exportDeal,
	exportDeals,
	dealForPost,
	forumPostBody,
	getDeal,
	importDeal,
	linkHref,
	listDeals,
	onDealChange,
	passForumTest,
	passedForumTest,
	removeDeal,
	removeLink,
	removeSub,
	setCheck,
	setForumPost,
	setRecord,
	setImage,
	setNotes,
	setStage,
	setSubDone,
	tidySavedAddresses,
	trackResult
} = await import('../../src/lib/vault/deals.js');
const { listSaved, saveProperty, setSavedImage, tidyAddress } =
	await import('../../src/lib/calculators/savedProperties.js');
const { nextStep, rehabStepHref, stepsFor } = await import('../../src/lib/vault/steps.js');

const ELM = '12 Elm St, Mesa, AZ 85201';
const OAK = '34 Oak St, Mesa, AZ 85201';
const RESULT = {
	at: '2026-01-01T00:00:00.000Z',
	id: 'cash-flow',
	name: 'Cash flow',
	label: 'Monthly',
	value: '$200',
	values: {}
};

beforeEach(() => {
	const items = new Map();
	globalThis.localStorage = {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
});

const dealFor = (address) => listDeals().find((deal) => deal.title === address);

test('passing a property deletes it and adding it again starts on the watchlist', () => {
	saveProperty({ address: ELM });
	setStage(dealFor(ELM).id, 'offer');
	removeDeal(dealFor(ELM).id);
	assert.deepEqual(listSaved(), []);
	assert.deepEqual(listDeals(), []);
	saveProperty({ address: ELM });
	assert.equal(dealFor(ELM).stage, 'watch');
});

test('a passed calculator result stays gone', () => {
	trackResult(RESULT);
	removeDeal(listDeals()[0].id);
	assert.deepEqual(listDeals(), []);
	assert.ok(JSON.parse(localStorage.getItem('rt_vault_deals'))[`result:${RESULT.at}`].hidden);
});

test('deals passed or hidden before this version are cleared and others stay', () => {
	saveProperty({ address: ELM });
	saveProperty({ address: OAK });
	trackResult(RESULT);
	const passedId = dealFor(ELM).id;
	localStorage.setItem(
		'rt_vault_deals',
		JSON.stringify({
			[passedId]: { stage: 'passed' },
			[`result:${RESULT.at}`]: { stage: 'passed', result: RESULT }
		})
	);
	clearPassedDeals();
	assert.deepEqual(
		listDeals().map((deal) => deal.title),
		[OAK]
	);
	assert.deepEqual(
		listSaved().map((saved) => saved.address),
		[OAK]
	);
});

test('a photo is saved without changing dates or order', () => {
	localStorage.setItem(
		'rt_analyze_properties',
		JSON.stringify([
			{ address: OAK, savedAt: '2026-01-02' },
			{ address: ELM, savedAt: '2026-01-01' }
		])
	);
	assert.equal(dealFor(ELM).needsPhoto, true);
	setSavedImage(ELM, 'https://photos.zillowstatic.com/a.jpg');
	assert.deepEqual(
		listDeals().map((deal) => deal.title),
		[OAK, ELM]
	);
	assert.equal(dealFor(ELM).image, 'https://photos.zillowstatic.com/a.jpg');
	assert.equal(dealFor(ELM).needsPhoto, false);
	assert.equal(listSaved()[1].savedAt, '2026-01-01');
	setSavedImage(OAK, '');
	assert.equal(dealFor(OAK).needsPhoto, false);
});

test('an address names its city, state and ZIP once', () => {
	for (const [address, tidy] of [
		[
			'1777 W OCOTILLO RD, CHANDLER, AZ, 85248, Chandler, AZ 85248',
			'1777 W OCOTILLO RD, Chandler, AZ 85248'
		],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ 85201', '12 Main St, Mesa, AZ 85201'],
		['12 Main St, Apt 4, Mesa, AZ 85201, Mesa, AZ 85201', '12 Main St, Apt 4, Mesa, AZ 85201'],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ', '12 Main St, Mesa, AZ 85201'],
		['12 Mesa St, Mesa, AZ 85201', '12 Mesa St, Mesa, AZ 85201'],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ 85202', '12 Main St, Mesa, AZ 85201, Mesa, AZ 85202'],
		['', '']
	])
		assert.equal(tidyAddress(address), tidy);
});

test('a saved home with a repeated address is tidied and keeps its stage', () => {
	const repeated = '12 ELM ST, MESA, AZ, 85201, Mesa, AZ 85201';
	saveProperty({ address: repeated, price: '300000' });
	setStage(dealFor(repeated).id, 'offer');
	tidySavedAddresses();
	const deal = dealFor('12 ELM ST, Mesa, AZ 85201');
	assert.equal(listDeals().length, 1);
	assert.equal(deal.stage, 'offer');
	assert.equal(deal.numbers.price, '300000');
	assert.equal(deal.needsPhoto, true);
});

test('tidying never replaces a home that is already saved', () => {
	saveProperty({ address: ELM, price: '1' });
	saveProperty({ address: `${ELM}, Mesa, AZ 85201`, price: '2' });
	tidySavedAddresses();
	assert.deepEqual(
		listSaved().map((saved) => saved.price),
		['2', '1']
	);
});

test('a deal keeps its own sub-issues, notes and resources and can be found by id', () => {
	saveProperty({ address: ELM });
	const { id } = dealFor(ELM);
	const sub = addSub(id, 'offer', '  Ask about the roof  ');
	assert.equal(sub.title, 'Ask about the roof');
	assert.equal(addSub(id, 'offer', '   '), null);
	assert.equal(addSub(id, 'watch', 'Nope'), null);
	setSubDone(id, sub.id, true);
	setNotes(id, 'Seller wants 30 days');
	addLink(id, 'Listing', 'zillow.com/home/1');
	const deal = getDeal(id);
	assert.deepEqual(
		deal.subs.map((s) => [s.title, s.done, s.stage]),
		[['Ask about the roof', true, 'offer']]
	);
	assert.equal(deal.notes, 'Seller wants 30 days');
	assert.deepEqual(
		deal.links.map((l) => [l.label, l.href]),
		[['Listing', 'https://zillow.com/home/1']]
	);
	removeSub(id, sub.id);
	removeLink(id, deal.links[0].id);
	assert.deepEqual(getDeal(id).subs, []);
	assert.deepEqual(getDeal(id).links, []);
	assert.equal(getDeal('property:missing'), null);
});

test('resource links accept web and email addresses and refuse anything else', () => {
	assert.equal(linkHref('example.com'), 'https://example.com/');
	assert.equal(linkHref('mailto:a@b.co'), 'mailto:a@b.co');
	assert.equal(linkHref('javascript:alert(1)'), '');
	assert.equal(linkHref('   '), '');
});

function freshStorage() {
	const items = new Map();
	globalThis.localStorage = {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
}

test('a deal exports in the server shape and comes back whole on another device', () => {
	saveProperty({ address: ELM, price: '300000', rent: '2200' });
	const { id } = dealFor(ELM);
	setStage(id, 'offer');
	setCheck(id, 'preapproval', true);
	const sub = addSub(id, 'offer', 'Ask about the roof');
	setSubDone(id, sub.id, true);
	setNotes(id, 'Seller wants 30 days');
	addLink(id, 'Listing', 'example.com/home');

	const doc = exportDeal(id);
	assert.equal(doc.key, id);
	assert.equal(doc.kind, 'property');
	assert.equal(doc.stage, 'offer');
	assert.deepEqual(doc.checks, { preapproval: true });
	assert.deepEqual(doc.subs, [
		{ ref: sub.id, stage: 'offer', title: 'Ask about the roof', done: true }
	]);
	assert.equal(doc.links[0].href, 'https://example.com/home');
	assert.equal(doc.snapshot.address, ELM);
	assert.ok(!('created_at' in doc));

	freshStorage();
	assert.deepEqual(listDeals(), []);
	importDeal(doc);
	const back = dealFor(ELM);
	assert.equal(back.stage, 'offer');
	assert.equal(back.checks.preapproval, true);
	assert.equal(back.subs[0].title, 'Ask about the roof');
	assert.equal(back.notes, 'Seller wants 30 days');
	assert.equal(back.links[0].label, 'Listing');
	assert.equal(back.numbers.price, '300000');
	assert.equal(back.updatedAt, doc.updated_at);
	assert.equal(exportDeals().length, 1);
});

test('a calculator result survives the round trip and a dropped deal stays gone', () => {
	trackResult(RESULT);
	const doc = exportDeals()[0];
	assert.equal(doc.kind, 'result');
	freshStorage();
	importDeal(doc);
	assert.equal(listDeals()[0].title, 'Cash flow');
	dropDeal(doc.key);
	assert.deepEqual(listDeals(), []);
});

test('changes are announced to listeners until they stop listening', () => {
	saveProperty({ address: ELM });
	const { id } = dealFor(ELM);
	const heard = [];
	const stop = onDealChange((key) => heard.push(key));
	setStage(id, 'analyze');
	addSub(id, 'offer', 'One');
	removeDeal(id);
	stop();
	setStage(id, 'offer');
	assert.deepEqual(heard, [id, id, id]);
});

test('sub-issues, resources and notes are capped to what the server accepts', () => {
	saveProperty({ address: ELM });
	const { id } = dealFor(ELM);
	assert.equal(addSub(id, 'offer', 'x'.repeat(300)).title.length, 200);
	for (let n = 1; n < 100; n++) addSub(id, 'offer', `step ${n}`);
	assert.equal(addSub(id, 'offer', 'one too many'), null);
	setNotes(id, 'n'.repeat(12000));
	assert.equal(getDeal(id).notes.length, 10000);
	assert.equal(addLink(id, 'long', `https://example.com/${'a'.repeat(2100)}`), null);
});

test('a deal photo can be set, replaced and cleared, and only web links are accepted', () => {
	saveProperty({ address: ELM });
	const { id } = dealFor(ELM);
	const heard = [];
	const stop = onDealChange((key) => heard.push(key));
	setImage(id, 'https://example.com/house.jpg');
	assert.equal(getDeal(id).image, 'https://example.com/house.jpg');
	assert.equal(setImage(id, 'javascript:alert(1)'), null);
	assert.equal(setImage(id, 'mailto:a@b.com'), null);
	assert.equal(getDeal(id).image, 'https://example.com/house.jpg');
	setImage(id, '');
	assert.equal(getDeal(id).image, '');
	stop();
	assert.deepEqual(heard, [id, id]);
});

test('the board has five stages and a closed deal leaves it for My doors', () => {
	assert.deepEqual(
		BOARD.map((stage) => stage.id),
		['watch', 'analyze', 'offer', 'escrow', 'prep']
	);
	assert.deepEqual(NEXT_STAGE, {
		watch: 'analyze',
		analyze: 'offer',
		offer: 'escrow',
		escrow: 'prep'
	});
	saveProperty({ address: '9 Oak St, Mesa, AZ 85201', price: '300000', rent: '2100' });
	const [deal] = listDeals();
	setStage(deal.id, 'vault');
	assert.equal(getDeal(deal.id).stage, 'vault');
	assert.ok(!BOARD.some((stage) => stage.id === getDeal(deal.id).stage));
});

test('each stage has its steps, Escrow starts with Inspection, and the last Post closing step adds it to the vault', () => {
	saveProperty({ address: '9 Oak St, Mesa, AZ 85201', price: '300000', rent: '2100' });
	const [deal] = listDeals();
	for (const stage of ['analyze', 'offer', 'escrow', 'prep']) {
		const steps = stepsFor(deal, stage);
		assert.deepEqual(
			steps.map((step) => step.id),
			CHECKLISTS[stage]
		);
	}
	assert.deepEqual(stepsFor(deal, 'watch'), []);
	assert.ok(stepsFor(deal, 'analyze').every((step) => step.check || step.actions.length));
	assert.equal(stepsFor(deal, 'analyze').at(-1).check, true);
	assert.equal(stepsFor(deal, 'escrow')[0].title, 'Inspection');
	assert.ok(!stepsFor(deal, 'escrow').some((step) => step.close));
	assert.deepEqual(
		stepsFor(deal, 'prep').map((step) => step.title),
		['Repairs/rehab completed', 'Advertised for rent', 'Tenant signed', 'Entered into your vault']
	);
	assert.equal(stepsFor(deal, 'prep').at(-1).close, true);
	assert.equal(nextStep(deal, 'analyze').id, 'numbers');
	setCheck(deal.id, 'numbers', true);
	assert.equal(nextStep(getDeal(deal.id), 'analyze').id, 'repairs');
});

test('a deal posted to the forums links to its post, and finishing feedback moves it to Offer', () => {
	saveProperty({ address: ELM, price: '300000', rent: '2100' });
	const [deal] = listDeals();
	setStage(deal.id, 'analyze');
	assert.match(forumPostBody(deal), /^Review my deal: 12 Elm St, Mesa, AZ 85201\./);
	assert.equal(dealForPost('post-1'), null);
	setForumPost(deal.id, 'post-1');
	assert.equal(dealForPost('post-1').id, deal.id);
	assert.equal(getDeal(deal.id).checks['second-opinion'], true);
	const step = stepsFor(getDeal(deal.id), 'analyze').find((s) => s.id === 'second-opinion');
	assert.equal(step.post, '/forums/post-1');
	assert.deepEqual(step.actions, []);
	assert.equal(passedForumTest(dealForPost('post-1')), false);
	const moved = passForumTest(deal.id);
	assert.equal(moved.stage, 'offer');
	assert.equal(passedForumTest(moved), true);
	assert.equal(passForumTest('property:nowhere'), null);
});

test('the forums step links back to the deal it came from', () => {
	saveProperty({ address: OAK, price: '250000', rent: '1900' });
	const [deal] = listDeals();
	const post = stepsFor(deal, 'analyze').find((step) => step.id === 'second-opinion');
	assert.equal(
		post.actions[0].href,
		`/forums?forum=analyze-my-deal&deal=${encodeURIComponent(deal.id)}`
	);
});

test('calculators opened from a deal carry its id so a cash-flowing result can move it on to the rehab', () => {
	saveProperty({ address: '9 Oak St, Mesa, AZ 85201', price: '300000', rent: '2100' });
	const [deal] = listDeals();
	const [numbers] = stepsFor(deal, 'analyze');
	for (const action of numbers.actions) {
		assert.equal(new URL(action.href, 'https://x.test').searchParams.get('deal'), deal.id);
	}
	const rehab = new URL(rehabStepHref(deal), 'https://x.test');
	assert.equal(rehab.pathname, '/analyze/rehab');
	assert.equal(rehab.searchParams.get('deal'), deal.id);
});

test('saving a step record ticks it, and only an accepted offer moves the deal to Escrow', () => {
	saveProperty({ address: OAK, price: '250000', rent: '1900' });
	const [deal] = listDeals();
	setStage(deal.id, 'offer');
	assert.equal(setRecord(deal.id, 'preapproval', { amount: '300000' }).checks.preapproval, true);
	const countered = setRecord(deal.id, 'offer', { amount: '240000', status: 'Countered' });
	assert.equal(countered.stage, 'offer');
	assert.equal(countered.checks.offer, false);
	const accepted = setRecord(deal.id, 'offer', { amount: '245000', status: 'Accepted' });
	assert.equal(accepted.stage, 'escrow');
	assert.equal(accepted.records.offer.amount, '245000');
	const cleared = setRecord(deal.id, 'preapproval', null);
	assert.equal(cleared.records.preapproval, undefined);
	assert.equal(cleared.checks.preapproval, false);
});

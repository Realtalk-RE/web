import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import {
	addressKey,
	listSaved,
	removeSaved,
	renameSaved,
	saveProperty,
	setSavedImage,
	setSavedNumbers,
	tidyAddress
} from '#lib/calculators/savedProperties.js';
import { listResults, resultHref } from '#lib/calculators/pastResults.js';
import { HREF_LIMIT, linkHref } from './linkHref.js';
import { monthlyPayment } from '#lib/components/Calculator/cashFlow.js';

const STORE = 'rt_vault_deals';

export const STEPS = [
	{
		id: 'analyze',
		num: 1,
		label: 'Analyze',
		note: 'Run the numbers and decide if it’s worth an offer.'
	},
	{
		id: 'offer',
		num: 2,
		label: 'Offer',
		note: 'Get pre-approved, get an agent and write your offer.'
	},
	{
		id: 'escrow',
		num: 3,
		label: 'Escrow',
		note: 'Your offer was accepted. Inspect, appraise, fund and close.'
	},
	{
		id: 'prep',
		num: 4,
		label: 'Post closing',
		note: 'You own it. Finish the work, rent it out and add it to your vault.'
	}
];
export const WATCH_STEP = {
	id: 'watch',
	num: 0,
	label: 'Watchlist',
	note: 'Properties you’re keeping an eye on.'
};
export const VAULT_STEP = {
	id: 'vault',
	num: 5,
	label: 'Owned',
	note: 'It closed and moved to My doors.'
};
export const BOARD = [WATCH_STEP, ...STEPS];
export const markOf = (stage) => (stage === 'prep' ? 'vault' : stage);
export const stageOfMark = (mark) => (mark === 'vault' ? 'prep' : mark);
export const MENU_STAGES = BOARD.map((stage) => ({ ...stage, id: markOf(stage.id) }));
export const NEXT_STAGE = { watch: 'analyze', analyze: 'offer', offer: 'escrow', escrow: 'prep' };

const OLD_STAGES = {
	analyzed: 'analyze',
	pursuing: 'offer',
	contract: 'escrow',
	closed: 'escrow'
};

export const CHECKLISTS = {
	analyze: ['numbers', 'repairs', 'second-opinion', 'forum-test'],
	offer: ['preapproval', 'agent', 'offer'],
	escrow: ['inspection', 'appraisal', 'loan', 'insurance', 'walkthrough'],
	prep: ['rehab-done', 'advertised', 'tenant', 'vault']
};

const stageIds = new Set([...BOARD, VAULT_STEP].map((s) => s.id));

function readRecords() {
	try {
		const records = JSON.parse(localStorage.getItem(STORE) ?? '{}');
		return records && typeof records === 'object' && !Array.isArray(records) ? records : {};
	} catch {
		return {};
	}
}

function writeRecords(records) {
	try {
		localStorage.setItem(STORE, JSON.stringify(records));
	} catch {
		return records;
	}
	return records;
}

const listeners = new Set();

export function onDealChange(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

const announce = (id) => listeners.forEach((listener) => listener(id));

function update(id, change) {
	const records = readRecords();
	records[id] = { ...(records[id] ?? {}), ...change, updatedAt: new Date().toISOString() };
	const written = writeRecords(records);
	announce(id);
	return written;
}

const money = (n) => `$${Math.round(Number(n)).toLocaleString('en-US')}`;

function calcHref(p) {
	const cashFlow = findCalculator('cash-flow');
	if (!cashFlow) return '/analyze';
	const [path, query] = prefillHref(cashFlow, p).split('?');
	const params = new URLSearchParams(query);
	params.set('address', p.address);
	params.set('picked', '1');
	params.set('deal', `property:${addressKey(p.address)}`);
	return `${path}?${params}`;
}

const fromAnalysis = (result, id, address) => ({
	value: result.value,
	valueLabel: result.label,
	href: resultHref(result, { address, dealId: id }),
	calc: result.id && result.values ? { id: result.id, values: result.values } : null
});

function fromProperty(p, result) {
	const id = `property:${addressKey(p.address)}`;
	const bits = [p.price && money(p.price), p.rent && `${money(p.rent)}/mo rent`].filter(Boolean);
	return {
		id,
		kind: 'property',
		name: '',
		address: p.address,
		image: p.image ?? '',
		needsPhoto: p.image === undefined,
		title: p.address,
		sub: bits.join(' · '),
		value: '',
		valueLabel: '',
		href: calcHref(p),
		numbers: { price: p.price, rent: p.rent, down: p.down, rate: p.rate, term: p.term },
		details: p.details ?? null,
		addedAt: p.savedAt ?? '',
		...(result ? fromAnalysis(result, id, p.address) : {})
	};
}

function fromResult(r, id) {
	const address = r.address ?? '';
	return {
		id,
		kind: 'result',
		name: r.title ?? '',
		address,
		title: r.title || address || r.name,
		sub: r.label,
		...fromAnalysis(r, id, address),
		numbers: {
			price: r.values?.price ?? '',
			rent: r.values?.rent ?? '',
			down: r.values?.down ?? '',
			rate: r.values?.rate ?? '',
			term: r.values?.term ?? ''
		},
		addedAt: r.at
	};
}

export function listDeals() {
	const records = readRecords();
	const fromSaved = listSaved()
		.filter((p) => addressKey(p.address))
		.map((p) => fromProperty(p, records[`property:${addressKey(p.address)}`]?.result));
	const tracked = Object.entries(records)
		.filter(([id, rec]) => id.startsWith('result:') && rec.result)
		.map(([id, rec]) => fromResult(rec.result, id));
	return [...fromSaved, ...tracked]
		.map((deal) => {
			const rec = records[deal.id] ?? {};
			const stage = OLD_STAGES[rec.stage] ?? rec.stage;
			return {
				...deal,
				stage: stageIds.has(stage) ? stage : 'watch',
				checks: { ...(rec.pursue ?? {}), ...(rec.checks ?? {}) },
				checkedAt: rec.checkedAt && typeof rec.checkedAt === 'object' ? rec.checkedAt : {},
				subs: Array.isArray(rec.subs) ? rec.subs : [],
				notes: typeof rec.notes === 'string' ? rec.notes : '',
				contact: cleanContact(rec.contact),
				lastContact: cleanDay(rec.lastContact),
				market: rec.market === 'off' ? 'off' : 'on',
				links: Array.isArray(rec.links) ? rec.links : [],
				forumPost: typeof rec.forumPost?.id === 'string' ? rec.forumPost : null,
				records: rec.records && typeof rec.records === 'object' ? rec.records : {},
				asks: Array.isArray(rec.asks) ? rec.asks : [],
				hidden: !!rec.hidden,
				updatedAt: rec.updatedAt ?? deal.addedAt
			};
		})
		.filter((deal) => !deal.hidden)
		.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function untrackedResults(limit = 5) {
	const records = readRecords();
	const kept = new Set(Object.values(records).map((rec) => rec.result?.at));
	return listResults()
		.filter((r) => !records[`result:${r.at}`] && !kept.has(r.at))
		.slice(0, limit);
}

export const trackResult = (result) => update(`result:${result.at}`, { result, stage: 'watch' });

export function saveAnalysis(result, { dealId = '', address = '' } = {}) {
	const deals = listDeals();
	const key = addressKey(address);
	const existing =
		deals.find((deal) => deal.id === dealId) ??
		deals.find((deal) => key && addressKey(deal.address) === key);
	const id = existing?.id ?? `result:${result.at}`;
	if (existing?.kind === 'property') setSavedNumbers(existing.address, result.values);
	update(id, {
		result: { ...result, address: address || existing?.address || '' },
		stage: !existing || existing.stage === 'watch' ? 'analyze' : existing.stage,
		checks: { ...existing?.checks, numbers: true },
		checkedAt: { ...existing?.checkedAt, numbers: new Date().toISOString() }
	});
	return id;
}

export const setStage = (id, stage) => stageIds.has(stage) && update(id, { stage });

export function setCheck(id, item, done) {
	const rec = readRecords()[id] ?? {};
	const current = { ...(rec.pursue ?? {}), ...(rec.checks ?? {}) };
	return update(id, {
		checks: { ...current, [item]: done },
		checkedAt: { ...rec.checkedAt, [item]: done ? new Date().toISOString() : '' }
	});
}

export function setForumPost(id, postId) {
	update(id, { forumPost: { id: String(postId), at: new Date().toISOString() } });
	return setCheck(id, 'second-opinion', true);
}

export function addAsk(id, stepId, postId, name = '') {
	const ask = { stepId, postId: String(postId), name, at: new Date().toISOString() };
	return update(id, { asks: [...(own(id).asks ?? []), ask].slice(-LIMITS.asks) });
}

export function setRecord(id, stepId, record) {
	const deal = getDeal(id);
	if (!deal) return null;
	const records = Object.fromEntries(
		Object.entries(deal.records).filter(([key]) => key !== stepId)
	);
	if (record) records[stepId] = { ...record, at: new Date().toISOString() };
	update(id, { records });
	setCheck(id, stepId, stepId === 'offer' ? record?.status === 'Accepted' : !!record);
	if (stepId === 'offer' && record?.status === 'Accepted' && deal.stage === 'offer')
		setStage(id, 'escrow');
	return getDeal(id);
}

export const forumPostHref = (deal) =>
	deal?.forumPost ? `/forums/${encodeURIComponent(deal.forumPost.id)}` : '';

export const dealForPost = (postId) =>
	listDeals().find((deal) => deal.forumPost?.id === String(postId)) ?? null;

export const passedForumTest = (deal) => !!deal?.checks?.['forum-test'];

export function passForumTest(id) {
	const deal = getDeal(id);
	if (!deal) return null;
	setCheck(id, 'forum-test', true);
	if (deal.stage === 'watch' || deal.stage === 'analyze') setStage(id, 'offer');
	return getDeal(id);
}

export function forumPostBody(deal) {
	return `Review my deal: ${deal.title}. Does the purchase price hold up? Check my numbers and my rehab estimate.`;
}

export const getDeal = (id) => listDeals().find((deal) => deal.id === id) ?? null;

const newId = () => Math.random().toString(36).slice(2, 10);

const own = (id) => readRecords()[id] ?? {};

export const LIMITS = {
	subs: 100,
	links: 50,
	subTitle: 200,
	label: 200,
	href: HREF_LIMIT,
	notes: 10000,
	asks: 50,
	contact: 200
};

export function addSub(id, stage, title) {
	const text = title.trim().slice(0, LIMITS.subTitle);
	if (!text || !CHECKLISTS[stage] || (own(id).subs ?? []).length >= LIMITS.subs) return null;
	const sub = { id: newId(), stage, title: text, done: false };
	update(id, { subs: [...(own(id).subs ?? []), sub] });
	return sub;
}

export function setSubDone(id, subId, done) {
	const subs = (own(id).subs ?? []).map((sub) =>
		sub.id === subId ? { ...sub, done, doneAt: done ? new Date().toISOString() : '' } : sub
	);
	return update(id, { subs });
}

export function removeSub(id, subId) {
	return update(id, { subs: (own(id).subs ?? []).filter((sub) => sub.id !== subId) });
}

export const setNotes = (id, notes) => update(id, { notes: notes.slice(0, LIMITS.notes) });

const CONTACT_ROLES = new Set(['agent', 'owner', 'wholesaler']);

function cleanContact(raw) {
	if (!raw || typeof raw !== 'object') return null;
	const text = (value) =>
		String(value ?? '')
			.trim()
			.slice(0, LIMITS.contact);
	const contact = {
		role: CONTACT_ROLES.has(raw.role) ? raw.role : '',
		name: text(raw.name),
		email: text(raw.email),
		phone: text(raw.phone)
	};
	return Object.values(contact).some(Boolean) ? contact : null;
}

export const setContact = (id, contact) => update(id, { contact: cleanContact(contact) });

const cleanDay = (day) =>
	/^\d{4}-\d{2}-\d{2}$/.test(day ?? '') && !Number.isNaN(Date.parse(day)) ? day : '';

export const setLastContact = (id, day) => update(id, { lastContact: cleanDay(day) });

export const setMarket = (id, market) => update(id, { market: market === 'off' ? 'off' : 'on' });

export { linkHref };

export function setImage(id, url) {
	if (!id.startsWith('property:')) return null;
	const image = url ? linkHref(url) : '';
	if (url && !/^https?:/.test(image)) return null;
	setSavedImage(id.slice('property:'.length), image);
	return update(id, {});
}

export function addLink(id, label, raw) {
	const href = linkHref(raw);
	if (!href || (own(id).links ?? []).length >= LIMITS.links) return null;
	const named = label.trim() || href.replace(/^https?:\/\//, '');
	const link = { id: newId(), label: named.slice(0, LIMITS.label), href };
	update(id, { links: [...(own(id).links ?? []), link] });
	return link;
}

export function removeLink(id, linkId) {
	return update(id, { links: (own(id).links ?? []).filter((link) => link.id !== linkId) });
}

export function removeDeal(id) {
	if (!id.startsWith('property:')) return update(id, { hidden: true });
	removeSaved(id.slice('property:'.length));
	const records = readRecords();
	delete records[id];
	const written = writeRecords(records);
	announce(id);
	return written;
}

export function clearPassedDeals() {
	for (const [id, record] of Object.entries(readRecords())) {
		if (record?.stage === 'passed' || record?.hidden) removeDeal(id);
	}
}

export function tidySavedAddresses() {
	const taken = new Set(listSaved().map((p) => addressKey(p.address)));
	for (const { address } of listSaved()) {
		const tidy = tidyAddress(address);
		const oldKey = addressKey(address);
		const newKey = addressKey(tidy);
		if (oldKey === newKey || taken.has(newKey)) continue;
		taken.add(newKey);
		renameSaved(address, tidy);
		const records = readRecords();
		const record = records[`property:${oldKey}`];
		if (!record) continue;
		delete records[`property:${oldKey}`];
		writeRecords({ ...records, [`property:${newKey}`]: record });
	}
}

function cityFrom(address) {
	const parts = address.split(',').map((part) => part.trim());
	return parts.length > 2 ? parts[1] : '';
}

export function doorDraftFrom(deal) {
	const price = Number(deal.numbers.price) || 0;
	const down = Number(deal.numbers.down);
	const loan = price && Number.isFinite(down) ? Math.round(price * (1 - down / 100)) : 0;
	const rate = Number(deal.numbers.rate);
	const term = Number(deal.numbers.term) || undefined;
	const payment = loan && rate ? Math.round(monthlyPayment(loan, rate, term)) : 0;
	const today = new Date().toISOString().slice(0, 10);
	return {
		name: deal.address.split(',')[0],
		address: deal.address,
		city: cityFrom(deal.address),
		purchase_price: price ? String(price) : '',
		current_value: price ? String(price) : '',
		loan_balance: loan ? String(loan) : '',
		monthly_rent: deal.numbers.rent ? String(deal.numbers.rent) : '',
		monthly_mortgage: payment ? String(payment) : '',
		purchased_on: today
	};
}

export function dealLines(deal) {
	const n = deal.numbers;
	return [
		deal.address ? `Property: ${deal.address}` : `Calculator: ${deal.title}`,
		n.price && `Price: ${money(n.price)}`,
		n.down && `Down payment: ${n.down}%`,
		n.rate && `Rate I used: ${n.rate}%`,
		n.rent && `Expected rent: ${money(n.rent)}/mo`,
		deal.value && `${deal.valueLabel}: ${deal.value}`
	].filter(Boolean);
}

const DRAFT_KEY = 'rt-vault-draft';

export function holdVaultDraft(draft) {
	try {
		sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
	} catch {
		return;
	}
}

export function takeVaultDraft() {
	try {
		const raw = sessionStorage.getItem(DRAFT_KEY);
		sessionStorage.removeItem(DRAFT_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}

const SNAPSHOT_BYTES = 7000;
const KEY_LIMIT = 200;

const onlyBooleans = (checks) =>
	Object.fromEntries(Object.entries(checks ?? {}).filter(([, done]) => typeof done === 'boolean'));

const trimmed = (snapshot) =>
	JSON.stringify(snapshot).length > SNAPSHOT_BYTES ? { ...snapshot, details: null } : snapshot;

function snapshotOf(deal, records) {
	if (deal.kind === 'result') return trimmed(records[deal.id]?.result ?? {});
	const key = deal.id.slice('property:'.length);
	const saved = listSaved().find((p) => addressKey(p.address) === key) ?? {};
	const result = records[deal.id]?.result;
	return trimmed(result ? { ...saved, result } : saved);
}

export function exportDeals() {
	const records = readRecords();
	return listDeals()
		.filter((deal) => deal.id.length <= KEY_LIMIT)
		.map((deal) => ({
			key: deal.id,
			kind: deal.kind,
			stage: deal.stage,
			title: deal.title,
			sub: deal.sub ?? '',
			value: deal.value ?? '',
			numbers: JSON.parse(JSON.stringify(deal.numbers ?? {})),
			snapshot: snapshotOf(deal, records),
			checks: onlyBooleans(deal.checks),
			notes: deal.notes,
			subs: deal.subs.map(({ id, stage, title, done }) => ({
				ref: id,
				stage,
				title,
				done: !!done
			})),
			links: deal.links.map(({ id, label, href }) => ({ ref: id, label: label ?? '', href })),
			updated_at: deal.updatedAt || new Date().toISOString()
		}));
}

export const exportDeal = (id) => exportDeals().find((doc) => doc.key === id) ?? null;

export function importDeal(doc) {
	if (doc.kind === 'property') {
		const address = doc.snapshot?.address;
		if (address && !listSaved().some((p) => addressKey(p.address) === addressKey(address)))
			saveProperty(doc.snapshot);
	}
	const records = readRecords();
	const result = doc.kind === 'result' ? doc.snapshot : doc.snapshot?.result;
	if (doc.kind === 'property' && result) setSavedNumbers(doc.snapshot.address, result.values ?? {});
	records[doc.key] = {
		...(records[doc.key] ?? {}),
		...(result ? { result } : {}),
		stage: doc.stage,
		pursue: {},
		checks: doc.checks ?? {},
		subs: (doc.subs ?? []).map(({ ref, stage, title, done }) => ({ id: ref, stage, title, done })),
		links: (doc.links ?? []).map(({ ref, label, href }) => ({ id: ref, label, href })),
		notes: doc.notes ?? '',
		hidden: false,
		updatedAt: doc.updated_at
	};
	return writeRecords(records);
}

export function dropDeal(id) {
	if (id.startsWith('property:')) removeSaved(id.slice('property:'.length));
	const records = readRecords();
	delete records[id];
	return writeRecords(records);
}

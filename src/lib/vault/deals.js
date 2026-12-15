import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import {
	addressKey,
	listSaved,
	removeSaved,
	renameSaved,
	tidyAddress
} from '#lib/calculators/savedProperties.js';
import { listResults, resultHref } from '#lib/calculators/pastResults.js';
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
	num: 4,
	label: 'Owned',
	note: 'It’s yours. It moves to My doors.'
};
export const BOARD = [WATCH_STEP, ...STEPS, VAULT_STEP];

const OLD_STAGES = {
	analyzed: 'analyze',
	pursuing: 'offer',
	contract: 'escrow',
	closed: 'escrow'
};

export const CHECKLISTS = {
	offer: ['preapproval', 'agent', 'offer'],
	escrow: ['inspection', 'appraisal', 'loan', 'insurance', 'walkthrough']
};

const stageIds = new Set(BOARD.map((s) => s.id));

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

function update(id, change) {
	const records = readRecords();
	records[id] = { ...(records[id] ?? {}), ...change, updatedAt: new Date().toISOString() };
	return writeRecords(records);
}

const money = (n) => `$${Math.round(Number(n)).toLocaleString('en-US')}`;

function calcHref(p) {
	const cashFlow = findCalculator('cash-flow');
	if (!cashFlow) return '/analyze';
	const [path, query] = prefillHref(cashFlow, p).split('?');
	const params = new URLSearchParams(query);
	params.set('address', p.address);
	params.set('picked', '1');
	return `${path}?${params}`;
}

function fromProperty(p) {
	const bits = [p.price && money(p.price), p.rent && `${money(p.rent)}/mo rent`].filter(Boolean);
	return {
		id: `property:${addressKey(p.address)}`,
		kind: 'property',
		image: p.image ?? '',
		needsPhoto: p.image === undefined,
		title: p.address,
		sub: bits.join(' · '),
		value: '',
		href: calcHref(p),
		numbers: { price: p.price, rent: p.rent, down: p.down, rate: p.rate, term: p.term },
		addedAt: p.savedAt ?? ''
	};
}

function fromResult(r) {
	return {
		id: `result:${r.at}`,
		kind: 'result',
		title: r.title || r.name,
		sub: r.label,
		value: r.value,
		href: resultHref(r),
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
		.map(fromProperty);
	const tracked = Object.entries(records)
		.filter(([id, rec]) => id.startsWith('result:') && rec.result)
		.map(([, rec]) => fromResult(rec.result));
	return [...fromSaved, ...tracked]
		.map((deal) => {
			const rec = records[deal.id] ?? {};
			const stage = OLD_STAGES[rec.stage] ?? rec.stage;
			return {
				...deal,
				stage: stageIds.has(stage) ? stage : 'watch',
				checks: { ...(rec.pursue ?? {}), ...(rec.checks ?? {}) },
				hidden: !!rec.hidden,
				updatedAt: rec.updatedAt ?? deal.addedAt
			};
		})
		.filter((deal) => !deal.hidden)
		.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function untrackedResults(limit = 5) {
	const records = readRecords();
	return listResults()
		.filter((r) => !records[`result:${r.at}`])
		.slice(0, limit);
}

export const trackResult = (result) => update(`result:${result.at}`, { result, stage: 'watch' });

export const setStage = (id, stage) => stageIds.has(stage) && update(id, { stage });

export function setCheck(id, item, done) {
	const rec = readRecords()[id] ?? {};
	const current = { ...(rec.pursue ?? {}), ...(rec.checks ?? {}) };
	return update(id, { checks: { ...current, [item]: done } });
}

export function removeDeal(id) {
	if (!id.startsWith('property:')) return update(id, { hidden: true });
	removeSaved(id.slice('property:'.length));
	const records = readRecords();
	delete records[id];
	return writeRecords(records);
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
		name: deal.kind === 'property' ? deal.title.split(',')[0] : '',
		address: deal.kind === 'property' ? deal.title : '',
		city: deal.kind === 'property' ? cityFrom(deal.title) : '',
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
		deal.kind === 'property' ? `Property: ${deal.title}` : `Calculator: ${deal.title}`,
		n.price && `Price: ${money(n.price)}`,
		n.down && `Down payment: ${n.down}%`,
		n.rate && `Rate I used: ${n.rate}%`,
		n.rent && `Expected rent: ${money(n.rent)}/mo`,
		deal.value && `${deal.sub}: ${deal.value}`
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

import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import { addressKey, listSaved } from '#lib/calculators/savedProperties.js';
import { listResults, resultHref } from '#lib/calculators/pastResults.js';
import { monthlyPayment } from '#lib/components/Calculator/cashFlow.js';

// The Vault's deal pipeline. A deal is a saved property (always tracked) or a calculator
// result the member chose to track. Stages and Pursue progress live in this browser for now;
// docs/server-todo.md ("Vault deals") has the server version, which keeps the same functions.

const STORE = 'rt_vault_deals';

export const STAGES = [
	{ id: 'analyzed', label: 'Analyzed', note: 'You ran the numbers' },
	{ id: 'pursuing', label: 'Pursuing', note: 'Getting pre-approved and an agent' },
	{ id: 'offer', label: 'Offer written', note: 'Your offer is in' },
	{ id: 'contract', label: 'Under contract', note: 'Inspections, appraisal, loan' },
	{ id: 'closed', label: 'Closed', note: 'It’s yours' },
	{ id: 'passed', label: 'Passed', note: 'Not this one' }
];

export const PURSUE_STEPS = ['preapproval', 'agent', 'offer'];

const stageIds = new Set(STAGES.map((s) => s.id));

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

function fromProperty(p) {
	const cashFlow = findCalculator('cash-flow');
	const bits = [p.price && money(p.price), p.rent && `${money(p.rent)}/mo rent`].filter(Boolean);
	return {
		id: `property:${addressKey(p.address)}`,
		kind: 'property',
		title: p.address,
		sub: bits.join(' · '),
		value: '',
		href: cashFlow ? prefillHref(cashFlow, p) : '/analyze',
		numbers: { price: p.price, rent: p.rent, down: p.down, rate: p.rate, term: p.term },
		addedAt: p.savedAt ?? ''
	};
}

function fromResult(r) {
	return {
		id: `result:${r.at}`,
		kind: 'result',
		title: r.name,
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

/** Every deal in the pipeline, newest change first. */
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
			return {
				...deal,
				stage: stageIds.has(rec.stage) ? rec.stage : 'analyzed',
				pursue: rec.pursue ?? {},
				hidden: !!rec.hidden,
				updatedAt: rec.updatedAt ?? deal.addedAt
			};
		})
		.filter((deal) => !deal.hidden)
		.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

/** Recent calculator results that aren't in the pipeline yet. */
export function untrackedResults(limit = 5) {
	const records = readRecords();
	return listResults()
		.filter((r) => !records[`result:${r.at}`])
		.slice(0, limit);
}

export const trackResult = (result) => update(`result:${result.at}`, { result, stage: 'analyzed' });

export const setStage = (id, stage) => stageIds.has(stage) && update(id, { stage });

export function setPursueStep(id, step, done) {
	const current = readRecords()[id]?.pursue ?? {};
	return update(id, { pursue: { ...current, [step]: done } });
}

/** Starting Pursue moves an analyzed deal along to Pursuing. */
export function startPursuing(deal) {
	if (deal.stage === 'analyzed') setStage(deal.id, 'pursuing');
}

/** Takes a deal off the board. A saved property stays saved in Analyze. */
export const removeDeal = (id) => update(id, { hidden: true });

/** Starting numbers for "Add to my doors" from a closed deal. */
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
		purchase_price: price ? String(price) : '',
		current_value: price ? String(price) : '',
		loan_balance: loan ? String(loan) : '',
		monthly_rent: deal.numbers.rent ? String(deal.numbers.rent) : '',
		monthly_mortgage: payment ? String(payment) : '',
		purchased_on: today
	};
}

/** The deal's numbers as plain lines, for the email to a lender or agent. */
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

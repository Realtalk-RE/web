import { linkHref } from './linkHref.js';

export const OFFER_STATUSES = ['Sent', 'Countered', 'Accepted', 'Rejected'];

const amountOf = (value) => Number(String(value ?? '').replace(/[^0-9.]/g, '')) || 0;

const money = (value) => {
	const n = amountOf(value);
	return n > 0 ? `$${Math.round(n).toLocaleString('en-US')}` : '';
};

const dateOf = (value) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return null;
	const [y, m, d] = value.split('-').map(Number);
	return new Date(y, m - 1, d);
};

const day = (value) =>
	dateOf(value)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) ?? '';

const LINK = (label) => ({ key: 'link', label, type: 'link' });

export const RECORDS = {
	preapproval: {
		fields: [
			{ key: 'lender', label: 'Lender', type: 'text' },
			{ key: 'amount', label: 'Approved amount', type: 'money' },
			LINK('Link to the letter')
		]
	},
	agent: {
		fields: [
			{ key: 'name', label: 'Agent’s name', type: 'text' },
			{ key: 'phone', label: 'Phone', type: 'tel' },
			{ key: 'email', label: 'Email', type: 'email' }
		]
	},
	offer: {
		fields: [
			{ key: 'amount', label: 'Offer price', type: 'money' },
			{ key: 'date', label: 'Date sent', type: 'date' },
			{ key: 'status', label: 'Status', type: 'status', options: OFFER_STATUSES }
		]
	},
	inspection: {
		fields: [
			{ key: 'date', label: 'Inspection date', type: 'date' },
			{ key: 'credit', label: 'Repair credit you got', type: 'money' },
			LINK('Link to the report')
		]
	},
	appraisal: {
		fields: [{ key: 'amount', label: 'Appraised value', type: 'money' }]
	},
	loan: {
		fields: [{ key: 'date', label: 'Clear to close date', type: 'date' }]
	},
	insurance: {
		fields: [
			{ key: 'name', label: 'Insurer', type: 'text' },
			{ key: 'amount', label: 'Yearly premium', type: 'money' }
		]
	},
	walkthrough: {
		fields: [{ key: 'date', label: 'Closing date', type: 'date' }]
	},
	repairs: {
		fields: [{ key: 'amount', label: 'Rehab estimate', type: 'money' }]
	},
	'rehab-done': {
		fields: [
			{ key: 'amount', label: 'What the rehab cost', type: 'money' },
			LINK('Link to the receipt or estimate')
		]
	},
	advertised: {
		fields: [{ key: 'amount', label: 'Asking rent', type: 'money' }, LINK('Link to the listing')]
	},
	tenant: {
		fields: [
			{ key: 'amount', label: 'Lease rent', type: 'money' },
			{ key: 'date', label: 'Lease starts', type: 'date' }
		]
	}
};

const SHOWN = {
	money: (raw) => ({ value: money(raw) }),
	date: (raw) => ({ value: day(raw) }),
	tel: (raw) => ({ value: raw, href: `tel:${raw.replace(/[^0-9+]/g, '')}` }),
	email: (raw) => ({ value: raw, href: `mailto:${encodeURIComponent(raw.trim())}` }),
	link: (raw) => ({ value: 'Open', href: linkHref(raw) })
};

export function recordFields(stepId, record) {
	return (RECORDS[stepId]?.fields ?? []).map(({ key, label, type }) => {
		const raw = String(record?.[key] ?? '');
		const shown = raw ? (SHOWN[type]?.(raw) ?? { value: raw }) : {};
		return shown.value ? { label, ...shown } : { label, value: 'Not added', empty: true };
	});
}

export const rehabHref = (record) =>
	record?.values
		? `/analyze/rehab?${new URLSearchParams({ ...record.values, from: 'result' })}`
		: '';

export const recordFor = (stepId) => RECORDS[stepId] ?? null;

export function cleanRecord(stepId, values) {
	const def = RECORDS[stepId];
	if (!def) return null;
	const out = {};
	for (const field of def.fields) {
		const raw = String(values?.[field.key] ?? '')
			.trim()
			.slice(0, 300);
		if (!raw) continue;
		if (field.type === 'status' && !field.options.includes(raw)) continue;
		if (field.type === 'date' && !dateOf(raw)) continue;
		if (field.type === 'link') {
			const href = linkHref(raw);
			if (href) out[field.key] = href;
			continue;
		}
		out[field.key] = raw;
	}
	return Object.keys(out).length ? out : null;
}

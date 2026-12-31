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

const join = (bits) => bits.filter(Boolean).join(' · ');

const LINK = (label) => ({ key: 'link', label, type: 'link' });

export const RECORDS = {
	preapproval: {
		count: 'pre-approved',
		fields: [
			{ key: 'lender', label: 'Lender', type: 'text' },
			{ key: 'amount', label: 'Approved amount', type: 'money' },
			LINK('Link to the letter')
		],
		summary: (r) => join([money(r.amount) && `Pre-approved for ${money(r.amount)}`, r.lender])
	},
	agent: {
		count: 'with an agent',
		fields: [
			{ key: 'name', label: 'Agent’s name', type: 'text' },
			{ key: 'phone', label: 'Phone', type: 'tel' },
			{ key: 'email', label: 'Email', type: 'email' }
		],
		summary: (r) => join([r.name, r.phone, r.email]),
		href: (r) =>
			r.email
				? `mailto:${encodeURIComponent(r.email.trim())}`
				: r.phone
					? `tel:${r.phone.replace(/[^0-9+]/g, '')}`
					: ''
	},
	offer: {
		count: 'offers out',
		fields: [
			{ key: 'amount', label: 'Offer price', type: 'money' },
			{ key: 'date', label: 'Date sent', type: 'date' },
			{ key: 'status', label: 'Status', type: 'status', options: OFFER_STATUSES }
		],
		summary: (r) => join([money(r.amount) && `Offered ${money(r.amount)}`, day(r.date), r.status])
	},
	inspection: {
		count: 'inspected',
		fields: [
			{ key: 'date', label: 'Inspection date', type: 'date' },
			{ key: 'credit', label: 'Repair credit you got', type: 'money' },
			LINK('Link to the report')
		],
		summary: (r) =>
			join([
				day(r.date) && `Inspected ${day(r.date)}`,
				money(r.credit) && `${money(r.credit)} credit`
			])
	},
	appraisal: {
		count: 'appraised',
		fields: [{ key: 'amount', label: 'Appraised value', type: 'money' }],
		summary: (r, deal) => {
			const value = amountOf(r.amount);
			const price = amountOf(deal?.numbers?.price);
			if (!value) return '';
			if (!price || value === price) return `Appraised ${money(value)}`;
			const gap = money(Math.abs(value - price));
			return `Appraised ${money(value)} · ${gap} ${value > price ? 'over' : 'under'} price`;
		}
	},
	loan: {
		count: 'cleared to close',
		fields: [{ key: 'date', label: 'Clear to close date', type: 'date' }],
		summary: (r) => (day(r.date) ? `Clear to close ${day(r.date)}` : '')
	},
	insurance: {
		count: 'insured',
		fields: [
			{ key: 'name', label: 'Insurer', type: 'text' },
			{ key: 'amount', label: 'Yearly premium', type: 'money' }
		],
		summary: (r) => join([r.name, money(r.amount) && `${money(r.amount)} a year`])
	},
	walkthrough: {
		count: 'closing set',
		fields: [{ key: 'date', label: 'Closing date', type: 'date' }],
		summary: (r, deal, now = new Date()) => {
			const when = dateOf(r.date);
			return when ? `${when <= now ? 'Closed' : 'Closing'} ${day(r.date)}` : '';
		}
	},
	repairs: {
		count: 'priced',
		fields: [{ key: 'amount', label: 'Rehab estimate', type: 'money' }],
		summary: (r) => (money(r.amount) ? `Rehab estimate ${money(r.amount)}` : ''),
		href: (r) =>
			r.values ? `/analyze/rehab?${new URLSearchParams({ ...r.values, from: 'result' })}` : ''
	},
	'rehab-done': {
		count: 'done',
		fields: [
			{ key: 'amount', label: 'What the rehab cost', type: 'money' },
			LINK('Link to the receipt or estimate')
		],
		summary: (r) => (money(r.amount) ? `Rehab cost ${money(r.amount)}` : 'Rehab done')
	},
	advertised: {
		count: 'listed',
		fields: [{ key: 'amount', label: 'Asking rent', type: 'money' }, LINK('Link to the listing')],
		summary: (r) => (money(r.amount) ? `Listed at ${money(r.amount)}/mo` : 'Listed for rent')
	},
	tenant: {
		count: 'leased',
		fields: [
			{ key: 'amount', label: 'Lease rent', type: 'money' },
			{ key: 'date', label: 'Lease starts', type: 'date' }
		],
		summary: (r) =>
			join([
				money(r.amount) && `Leased at ${money(r.amount)}/mo`,
				day(r.date) && `starts ${day(r.date)}`
			])
	}
};

export const recordFor = (stepId) => RECORDS[stepId] ?? null;

export function recordSummary(stepId, record, deal) {
	const def = RECORDS[stepId];
	return def && record ? def.summary(record, deal) || 'Saved' : '';
}

export function recordHref(stepId, record) {
	const def = RECORDS[stepId];
	if (!def || !record) return '';
	if (def.href) return def.href(record);
	return record.link ? linkHref(record.link) : '';
}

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

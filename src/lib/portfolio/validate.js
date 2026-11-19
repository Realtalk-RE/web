export const LIMITS = {
	name: 80,
	address: 200,
	city: 80,
	units: 1000,
	dollars: 1_000_000_000,
	monthly: 10_000_000
};

const MONEY_PATTERN = /^\$?\s*(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const MONEY_FIELDS = [
	{ key: 'monthly_rent', label: 'Rent', max: LIMITS.monthly },
	{ key: 'monthly_mortgage', label: 'Mortgage', max: LIMITS.monthly },
	{ key: 'monthly_expenses', label: 'Monthly costs', max: LIMITS.monthly },
	{ key: 'purchase_price', label: 'Purchase price', max: LIMITS.dollars },
	{ key: 'current_value', label: 'Value today', max: LIMITS.dollars },
	{ key: 'loan_balance', label: 'Loan balance', max: LIMITS.dollars }
];

const formatLimit = (n) => n.toLocaleString('en-US');

function textError(value, label, max, required) {
	const text = String(value ?? '').trim();
	if (!text) return required ? `${label} is required.` : '';
	if ([...text].length > max) return `${label} must be ${max} characters or fewer.`;
	return '';
}

function moneyError(value, { label, max }) {
	const text = String(value ?? '').trim();
	if (!text) return '';
	if (!MONEY_PATTERN.test(text)) return `${label} must be a dollar amount, like 1,500.`;
	const amount = Number(text.replace(/[$,\s]/g, ''));
	if (amount > max) return `${label} can’t be more than $${formatLimit(max)}.`;
	return '';
}

function unitsError(value) {
	const text = String(value ?? '').trim();
	if (!text) return '';
	if (!/^\d+$/.test(text)) return 'Units must be a whole number.';
	const units = Number(text);
	if (units < 1) return 'Units must be at least 1.';
	if (units > LIMITS.units) return `Units can’t be more than ${formatLimit(LIMITS.units)}.`;
	return '';
}

function dateError(value, today) {
	const text = String(value ?? '').trim();
	if (!text) return '';
	if (!DATE_PATTERN.test(text)) return 'Use a date like 2024-03-12.';
	const parsed = new Date(`${text}T00:00:00Z`);
	if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
		return 'That date doesn’t exist.';
	}
	if (parsed.getTime() > today.getTime()) return 'Purchase date can’t be in the future.';
	return '';
}

export function validateDraft(draft, today = new Date()) {
	const errors = {
		name: textError(draft.name, 'Name', LIMITS.name, true),
		address: textError(draft.address, 'Address', LIMITS.address, false),
		city: textError(draft.city, 'City', LIMITS.city, true),
		units: unitsError(draft.units),
		purchased_on: dateError(draft.purchased_on, today)
	};
	for (const field of MONEY_FIELDS) errors[field.key] = moneyError(draft[field.key], field);
	return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;

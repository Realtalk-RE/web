const blank = (value) => value === '' || value == null;

export const PERIODS = [
	{ id: 'month', label: 'Monthly' },
	{ id: 'year', label: 'Yearly' }
];

export const toYear = (month) => (blank(month) ? '' : String(Math.round(Number(month) * 12)));

export const toMonth = (year) =>
	blank(year) ? '' : String(Math.round((Number(year) / 12) * 100) / 100);

export function yearlyKeys(fields, groups = []) {
	const keys = groups.find((group) => group.label === 'Expenses')?.keys ?? [];
	return fields
		.filter((f) => keys.includes(f.key) && f.prefix === '$' && (f.suffix ?? '').trim() === '/mo')
		.map((f) => f.key);
}

export const fromTyped = (text, per) => (per === 'year' ? toMonth(text) : text);

export const periodOf = (boxes, key, per) => boxes[key] ?? per;

export const keptBoxes = (boxes, values) =>
	Object.fromEntries(Object.entries(boxes).filter(([key]) => !blank(values[key])));

export const yearText = (typed, key, month) =>
	typed.key === key && typed.month === month ? typed.text : toYear(month);

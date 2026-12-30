const pad = (n) => String(n).padStart(2, '0');

export const toKey = (date) =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function toDate(key) {
	const [year, month, day] = key.split('-').map(Number);
	return new Date(year, month - 1, day);
}

export function addDays(key, days) {
	const date = toDate(key);
	return toKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

export function addMonths(monthKey, months) {
	const date = toDate(`${monthKey}-01`);
	return toKey(new Date(date.getFullYear(), date.getMonth() + months, 1)).slice(0, 7);
}

export function monthOf(monthKey) {
	const first = toDate(`${monthKey}-01`);
	const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
	return {
		key: monthKey,
		name: first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
		lead: first.getDay(),
		days: Array.from({ length: count }, (_, i) => `${monthKey}-${pad(i + 1)}`)
	};
}

export const longDay = (key) =>
	toDate(key).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export const shortDay = (key) =>
	toDate(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function pickDay({ start, end }, day) {
	if (!start || end) return { start: day, end: '' };
	return day > start ? { start, end: day } : { start: day, end: '' };
}

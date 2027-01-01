export const REACH_OUT = 'Reach out to the owner';

const pad = (n) => String(n).padStart(2, '0');

export const stamp = (d) =>
	`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function daysOut(days, from = new Date()) {
	const d = new Date(from);
	d.setDate(d.getDate() + days);
	d.setHours(9, 0, 0, 0);
	return d;
}

export const unreadMark = (count) => (count > 9 ? '9+' : count > 0 ? String(count) : '');

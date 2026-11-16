const ZIP = /^\d{5}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_AMOUNT = 1_000_000;
const OLDEST_YEARS = 2;

export function todayISO(now = new Date()) {
	const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
	return local.toISOString().slice(0, 10);
}

export function parseAmount(text) {
	const digits = String(text).replace(/[$,\s]/g, '');
	if (!/^\d+(\.\d{1,2})?$/.test(digits)) return null;
	return Math.round(Number(digits));
}

export function validatePriceReport({ zip, service, amount, paidOn }, now = new Date()) {
	const errors = {};
	if (!ZIP.test(zip.trim())) errors.zip = 'Enter a 5-digit zip.';
	if (!service) errors.service = 'Pick a service.';
	const dollars = parseAmount(amount);
	if (dollars === null) errors.amount = 'Enter what you paid in dollars.';
	else if (dollars > MAX_AMOUNT) errors.amount = 'That’s over $1,000,000.';
	const day = paidOn.trim();
	const today = todayISO(now);
	const oldest = todayISO(
		new Date(now.getFullYear() - OLDEST_YEARS, now.getMonth(), now.getDate())
	);
	if (!DAY.test(day) || Number.isNaN(Date.parse(day)))
		errors.paidOn = 'Use a date like ' + today + '.';
	else if (day > today) errors.paidOn = 'That date hasn’t happened yet.';
	else if (day < oldest) errors.paidOn = 'Only prices from the last two years count.';
	return { errors, report: { zip: zip.trim(), service, amount: dollars, paidOn: day } };
}

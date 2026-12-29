const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export const NOT_APPLICABLE = /^(n\/?a|none|no|nil|-+|–|—)$/i;
export const SELF_MANAGED = /^(self|me|myself|owner|self[ -]?managed|i do)$/i;
export const TOTAL_ROW = /^(grand |sub ?)?totals?\b|^averages?\b|^sum\b/i;
export const PAID_OFF = /paid ?off|free (and|&) clear|no (loan|mortgage)/i;

export const cleanHeading = (heading) =>
	heading
		.toLowerCase()
		.replace(/#/g, ' number ')
		.replace(/[^a-z0-9%&]+/g, ' ')
		.trim();

export const saysYear = (heading) => /annual|year|\byr\b/.test(heading);

export function readMoney(text) {
	const typed = text
		.toLowerCase()
		.replace(/\s*(\/|per )\s*(mo|month|yr|year)\w*\.?$/, '')
		.replace(/[$,\s]/g, '');
	const short = typed.match(/^(\d*\.?\d+)(k|m)$/);
	if (short) return Math.round(Number(short[1]) * (short[2] === 'k' ? 1e3 : 1e6));
	return /^(\d*\.?\d+|\d+\.)$/.test(typed) ? Math.round(Number(typed) * 100) / 100 : null;
}

const fullYear = (year) => (year.length === 4 ? year : `${Number(year) > 50 ? '19' : '20'}${year}`);

function monthOf(month, year) {
	const m = Number(month);
	const y = fullYear(String(year));
	return m >= 1 && m <= 12 && /^(19|20)\d\d$/.test(y) ? `${String(m).padStart(2, '0')}/${y}` : null;
}

export function readMonth(text) {
	const typed = text.trim().replace(/\s+\d{1,2}:\d\d.*$/, '');
	let hit = typed.match(/^(\d{1,2})[/.-]\d{1,2}[/.-](\d{4}|\d{2})$/);
	if (hit) return monthOf(hit[1], hit[2]);
	hit = typed.match(/^(\d{4})[/-](\d{1,2})([/-]\d{1,2})?(T.*)?$/);
	if (hit) return monthOf(hit[2], hit[1]);
	hit = typed.match(/^(\d{1,2})[/-](\d{4})$/);
	if (hit) return monthOf(hit[1], hit[2]);
	hit =
		typed.match(/^([a-z]{3,9})\.?[\s-]+(?:\d{1,2}(?:st|nd|rd|th)?,?\s+)?(\d{4})$/i) ??
		typed.match(/^([a-z]{3})-(\d\d)$/i);
	if (!hit) return null;
	const at = MONTHS.indexOf(hit[1].slice(0, 3).toLowerCase());
	return at < 0 ? null : monthOf(at + 1, hit[2]);
}

export function readRate(text) {
	const n = readMoney(text.replace('%', ''));
	if (n === null) return null;
	const typed = parseFloat(text.replace(/[%\s]/g, ''));
	const rate = !/%/.test(text) && n > 0 && n < 0.25 ? typed * 100 : typed;
	return rate <= 30 ? Math.round(rate * 1000) / 1000 : null;
}

export function readPercent(text, rent) {
	const n = readMoney(text.replace('%', ''));
	if (n === null) return null;
	if (/%/.test(text)) return n <= 100 ? n : null;
	if (/\$/.test(text) || n > 50) return rent ? Math.round((n / rent) * 1000) / 10 : null;
	return n > 0 && n < 1 ? Math.round(n * 1000) / 10 : n;
}

export function readLoanType(text) {
	const typed = text.toLowerCase();
	if (/heloc/.test(typed)) return 'HELOC';
	if (/seller|owner|subto|sub to/.test(typed)) return 'Seller loan';
	if (/arm\b|adjust|variable/.test(typed)) return 'Adjustable';
	const years = typed.match(/\b(10|15|20|25|30|40)\b/)?.[1];
	return years ? `${years}-yr fixed` : '';
}

export function readYesNo(text) {
	if (/^(y|yes|true|escrowed)$/i.test(text)) return true;
	return /^(n|no|false)$/i.test(text) ? false : null;
}

export function perYear(text, unit) {
	const n = readMoney(text);
	if (n === null) return null;
	const said = /(\/|per )\s*mo/i.test(text) ? 'month' : /(\/|per )\s*y/i.test(text) ? 'year' : unit;
	return Math.round(said === 'month' ? n * 12 : n);
}

const SEPARATORS = [',', '\t', ';'];

export function readCells(file) {
	const text = file.replace(/^\uFEFF/, '');
	const sample = text
		.split(/\r?\n/)
		.slice(0, 8)
		.join('\n')
		.replace(/"[^"]*"/g, '');
	const separator = SEPARATORS.reduce((best, next) =>
		sample.split(next).length > sample.split(best).length ? next : best
	);
	const rows = [];
	let row = [];
	let cell = '';
	let quoted = false;
	const endCell = () => {
		row.push(cell.trim());
		cell = '';
	};
	const endRow = () => {
		endCell();
		rows.push(row);
		row = [];
	};
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (quoted) {
			if (char !== '"') cell += char;
			else if (text[i + 1] === '"') {
				cell += '"';
				i++;
			} else quoted = false;
		} else if (char === '"' && !cell.trim()) {
			quoted = true;
			cell = '';
		} else if (char === separator) endCell();
		else if (char === '\n' || char === '\r') {
			if (char === '\r' && text[i + 1] === '\n') i++;
			endRow();
		} else cell += char;
	}
	if (cell || row.length) endRow();
	return rows.filter((cells) => cells.some(Boolean));
}

export const DEFAULT_CONTINGENCY = 10;
export const NATIONAL_LABOR_INDEX = 100;

const toNumber = (value) => {
	if (value === '' || value == null) return NaN;
	return Number(value);
};

export function resolveLaborIndex(...candidates) {
	for (const candidate of candidates) {
		const index = toNumber(candidate);
		if (Number.isFinite(index) && index > 0) return index;
	}
	return NATIONAL_LABOR_INDEX;
}

export function resolveContingency(value) {
	const percent = toNumber(value);
	return Number.isFinite(percent) && percent >= 0 ? percent : DEFAULT_CONTINGENCY;
}

export function todayIso(now = new Date()) {
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${now.getFullYear()}-${month}-${day}`;
}

export const bidMoney = (amount) => `$${Math.round(amount).toLocaleString('en-US')}`;

export const bidDateLabel = (iso) =>
	new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
		timeZone: 'UTC',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	});

export function buildBid({
	jobs = [],
	allowances = [],
	laborIndex,
	contingencyPercent,
	overheadPercent = 0,
	address = '',
	date = todayIso()
}) {
	const index = resolveLaborIndex(laborIndex);
	let marked = 0;
	const lines = jobs
		.map((job) => {
			const material = Math.round(Number(job.materials) || 0);
			const rate = job.fixed ? NATIONAL_LABOR_INDEX : index;
			const labor = Math.round(((Number(job.labor) || 0) * rate) / NATIONAL_LABOR_INDEX);
			if (!job.rough) marked += material + labor;
			return { name: job.label, material, labor, total: material + labor };
		})
		.filter((line) => line.total > 0);
	const extras = allowances
		.map((item) => ({ name: item.label, amount: Math.round(Number(item.amount) || 0) }))
		.filter((item) => item.amount > 0);
	const overhead = Math.round((marked * overheadPercent) / 100);
	const subtotal =
		overhead +
		lines.reduce((sum, line) => sum + line.total, 0) +
		extras.reduce((sum, item) => sum + item.amount, 0);
	const percent = resolveContingency(contingencyPercent);
	const contingency = Math.round((subtotal * percent) / 100);
	return {
		address: String(address ?? '').trim(),
		date,
		laborIndex: index,
		laborAssumed: index === NATIONAL_LABOR_INDEX,
		lines,
		allowances: extras,
		overheadPercent,
		overhead,
		subtotal,
		contingencyPercent: percent,
		contingency,
		total: subtotal + contingency
	};
}

export function bidAsText(bid) {
	const scope = bid.lines.map(
		(line) =>
			`${line.name}: materials ${bidMoney(line.material)}, labor ${bidMoney(line.labor)}, total ${bidMoney(line.total)}`
	);
	const extras = bid.allowances.map((item) => `${item.name}: ${bidMoney(item.amount)}`);
	const laborNote = bid.laborAssumed
		? 'Labor uses the national average.'
		: `Labor is ${bid.laborIndex}% of the national average.`;
	const overhead = bid.overhead
		? [`Overhead and profit (${bid.overheadPercent}%): ${bidMoney(bid.overhead)}`]
		: [];
	const property = bid.address ? [`Property: ${bid.address}`] : [];
	return [
		'Rehab bid',
		...property,
		`Date: ${bidDateLabel(bid.date)}`,
		'',
		'Scope of work',
		...scope,
		...extras,
		...overhead,
		'',
		`Subtotal: ${bidMoney(bid.subtotal)}`,
		`Contingency (${bid.contingencyPercent}%): ${bidMoney(bid.contingency)}`,
		`Total: ${bidMoney(bid.total)}`,
		'',
		laborNote
	].join('\n');
}

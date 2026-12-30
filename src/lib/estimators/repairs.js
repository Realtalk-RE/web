import { buildBid } from '#lib/calculators/rehabBid.js';
import {
	BIG_PARTS,
	OVERHEAD_PCT,
	hvacSize,
	permitTotal,
	windowsFor
} from '#lib/calculators/rehabCosts.js';
import { PRICES, SUNDRIES, materials } from '#lib/calculators/rehabMaterials.js';
import {
	REHAB_FLOORS,
	REHAB_INSTALLED,
	REHAB_LABOR_SHARE,
	REHAB_LEVELS
} from '#lib/calculators/planning.js';

const SQFT_STEP = 100;
const SQFT_PER_DOOR = 200;
const DUMPSTER_LOAD = 550;

export const OWN_PRICES = {
	doorLabor: 150,
	walls: { perSqft: 2, share: 0.8 },
	wiring: { perSqft: 8, share: 0.7 },
	pipes: { perSqft: 5, share: 0.7 },
	deck: { perSqft: 45, share: 0.55, size: 200 }
};

const roundSqft = (sqft) => Math.max(SQFT_STEP, Math.round(sqft / SQFT_STEP) * SQFT_STEP);
const bySqft = { unit: 'sq ft', by: SQFT_STEP, max: 10000, start: roundSqft };
const counted = (unit, units = `${unit}s`, max = 10) => ({
	unit,
	units,
	by: 1,
	max,
	start: () => 1
});
const finished = (cost, share) => ({
	materials: cost * (1 - share),
	labor: cost * share,
	rough: true
});
const perSqft =
	({ perSqft: price, share }) =>
	(qty) =>
		finished(qty * price, share);

export const REPAIRS = [
	{
		id: 'kitchen',
		label: 'New kitchen',
		words: /kitchen|cabinet|counter ?top/,
		permit: 'kitchen',
		...counted('kitchen', 'kitchens', 4),
		cost: (qty) => ({
			materials: qty * materials.kitchen('moderate'),
			labor: qty * REHAB_LEVELS.moderate.kitchen * REHAB_LABOR_SHARE.kitchen
		})
	},
	{
		id: 'outside',
		label: 'Paint the outside',
		words: /(paint|stain).*(outside|exterior)|(outside|exterior).*paint/,
		...bySqft,
		cost: (qty) => ({
			materials: materials.exteriorPaint(qty),
			labor: qty * REHAB_INSTALLED.exteriorPaint * REHAB_LABOR_SHARE.exteriorPaint
		})
	},
	{
		id: 'inside',
		label: 'Paint the inside',
		words: /paint/,
		...bySqft,
		cost: (qty) => ({
			materials: materials.interiorPaint(qty),
			labor: qty * REHAB_INSTALLED.interiorPaint * REHAB_LABOR_SHARE.interiorPaint
		})
	},
	{
		id: 'floors',
		label: 'New floors',
		words: /floor|carpet|vinyl plank|\blvp\b|hardwood/,
		...bySqft,
		cost: (qty) => ({
			materials: materials.flooring('vinyl', qty),
			labor: qty * REHAB_FLOORS.vinyl.installed * REHAB_FLOORS.vinyl.share
		})
	},
	{
		id: 'roof',
		label: 'New roof',
		words: /roof|shingle/,
		permit: 'roof',
		...bySqft,
		cost: (qty) => ({
			materials: materials.roof(qty),
			labor: Math.max(9000, qty * 7) * REHAB_LABOR_SHARE.roof
		})
	},
	{
		id: 'windows',
		label: 'New windows',
		words: /window/,
		permit: 'windows',
		...counted('window', 'windows', 60),
		start: windowsFor,
		cost: (qty) => finished(qty * BIG_PARTS.windows.each, BIG_PARTS.windows.share)
	},
	{
		id: 'doors',
		label: 'New doors',
		words: /door/,
		...counted('door', 'doors', 40),
		start: (sqft) => Math.max(1, Math.round(sqft / SQFT_PER_DOOR)),
		cost: (qty) => ({
			materials: qty * PRICES.door.price * (1 + SUNDRIES),
			labor: qty * OWN_PRICES.doorLabor
		})
	},
	{
		id: 'walls',
		label: 'Patch the walls',
		words: /wall|drywall|sheetrock|plaster/,
		...bySqft,
		cost: perSqft(OWN_PRICES.walls)
	},
	{
		id: 'bathroom',
		label: 'New bathroom',
		words: /bath|shower/,
		permit: 'baths',
		...counted('bathroom'),
		cost: (qty) => ({
			materials: qty * materials.bath('moderate'),
			labor: qty * REHAB_LEVELS.moderate.bath * REHAB_LABOR_SHARE.bath
		})
	},
	{
		id: 'waterHeater',
		label: 'Water heater',
		words: /water heater|hot water/,
		permit: 'waterHeater',
		...counted('heater'),
		cost: (qty) => finished(qty * BIG_PARTS.waterHeater.each, BIG_PARTS.waterHeater.share)
	},
	{
		id: 'hvac',
		label: 'Heating and cooling',
		words: /heating|cooling|hvac|furnace|\bac\b|a\/c|air condition|heat pump/,
		permit: 'hvac',
		...counted('system'),
		start: (sqft) => hvacSize(sqft).systems,
		cost: (qty, sqft) => ({
			materials: qty * materials.hvac(hvacSize(sqft).each),
			labor: qty * 9000 * REHAB_LABOR_SHARE.hvac
		})
	},
	{
		id: 'wiring',
		label: 'New wiring',
		words: /wiring|rewire|electric/,
		permit: 'wiring',
		...bySqft,
		cost: perSqft(OWN_PRICES.wiring)
	},
	{
		id: 'pipes',
		label: 'New pipes',
		words: /pipe|plumb/,
		permit: 'pipes',
		...bySqft,
		cost: perSqft(OWN_PRICES.pipes)
	},
	{
		id: 'foundation',
		label: 'Fix the foundation',
		words: /foundation/,
		permit: 'foundation',
		...counted('repair'),
		cost: (qty) => finished(qty * BIG_PARTS.foundation.each, BIG_PARTS.foundation.share)
	},
	{
		id: 'deck',
		label: 'New deck or porch',
		words: /deck|porch/,
		permit: 'deck',
		...bySqft,
		start: () => OWN_PRICES.deck.size,
		cost: perSqft(OWN_PRICES.deck)
	},
	{
		id: 'junk',
		label: 'Haul away junk',
		words: /junk|trash|haul|dumpster|clean ?out/,
		...counted('load'),
		cost: (qty) => ({ materials: qty * DUMPSTER_LOAD, labor: 0, rough: true })
	}
];

const repairsById = new Map(REPAIRS.map((repair) => [repair.id, repair]));
const MATCH_FIRST = ['waterHeater', 'hvac', 'outside'];
const MATCH_ORDER = [
	...MATCH_FIRST.map((id) => repairsById.get(id)),
	...REPAIRS.filter((repair) => !MATCH_FIRST.includes(repair.id))
];

export const STARTING_JOBS = [{ id: 'kitchen' }, { id: 'inside' }, { id: 'floors' }];
export const repairFor = (id) => repairsById.get(id);
export const quantityOf = (job, sqft) => job.qty ?? repairFor(job.id).start(sqft);

export function quantityText(id, qty) {
	const { unit, units = unit } = repairFor(id);
	return `${qty.toLocaleString('en-US')} ${qty === 1 ? unit : units}`;
}

const NUMBER_WORDS = {
	one: 1,
	two: 2,
	three: 3,
	four: 4,
	five: 5,
	six: 6,
	seven: 7,
	eight: 8,
	nine: 9,
	ten: 10
};

function quantityIn(text, repair) {
	const typed = text.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+/)?.[0];
	const word = text.split(/\s+/).find((part) => part in NUMBER_WORDS);
	const qty = typed ? Number(typed) : (NUMBER_WORDS[word] ?? 0);
	if (!qty || (repair.unit === 'sq ft' && qty < SQFT_STEP)) return undefined;
	return Math.min(qty, repair.max);
}

export function readRepairs(text) {
	const parts = String(text ?? '')
		.toLowerCase()
		.replace(/heating (and|&) cooling/g, 'hvac')
		.replace(/(\d),(\d{3})/g, '$1$2')
		.split(/[,;\n+&]|\band\b/)
		.map((part) => part.trim())
		.filter(Boolean);
	const jobs = [];
	const unknown = [];
	for (const part of parts) {
		const repair = MATCH_ORDER.find(({ words }) => words.test(part));
		if (!repair) unknown.push(part);
		else jobs.push({ id: repair.id, qty: quantityIn(part, repair) });
	}
	return { jobs, unknown };
}

export function addJobs(current, added) {
	const next = [...current];
	for (const job of added) {
		const at = next.findIndex(({ id }) => id === job.id);
		if (at === -1) next.push(job);
		else if (job.qty) next[at] = job;
	}
	return next;
}

export function repairBid(jobs, sqft, labor) {
	const permits = permitTotal(jobs.map(({ id }) => repairFor(id).permit).filter(Boolean));
	return buildBid({
		jobs: jobs.map((job) => {
			const repair = repairFor(job.id);
			return { label: repair.label, ...repair.cost(quantityOf(job, sqft), sqft) };
		}),
		allowances: [{ label: 'Permits', amount: permits }],
		laborIndex: labor?.index,
		overheadPercent: OVERHEAD_PCT
	});
}

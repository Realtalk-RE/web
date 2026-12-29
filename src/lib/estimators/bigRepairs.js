import { findCalculator } from '#lib/calculators/index.js';
import { PRICES } from '#lib/calculators/rehabMaterials.js';

export const REPAIR_SIZE = 1400;
const SOON = 5;
const SYSTEMS = [
	{ id: 'roof', label: 'Roof', lasts: 25, age: 'roofAge' },
	{ id: 'hvac', label: 'Heating and cooling', lasts: 15, age: 'hvacAge' },
	{ id: 'waterHeater', label: 'Water heater', lasts: 10, age: 'heaterAge' },
	{ id: 'windows', label: 'Windows', lasts: 30 },
	{ id: 'exterior', label: 'Exterior paint', lasts: 9 },
	{ id: 'appliances', label: 'Kitchen appliances', lasts: 12 }
];

function costOf(id, sqft, labor) {
	if (id === 'appliances')
		return ['range', 'fridge', 'dishwasher', 'microwave'].reduce(
			(sum, item) => sum + PRICES[item].price,
			0
		);
	const rehab = findCalculator('rehab');
	return rehab.figures({
		[rehab.picker.key]: id,
		sqft: String(sqft),
		labor: String(labor)
	}).subtotal;
}

export function bigRepairs({ sqft = 0, labor = 100, ages = {} }) {
	const items = SYSTEMS.map(({ id, label, lasts, age }) => {
		const cost = costOf(id, sqft || REPAIR_SIZE, labor);
		const known = age && ages[age] != null;
		const left = known ? Math.max(1, lasts - ages[age]) : lasts;
		return { id, label, lasts, cost, monthly: cost / left / 12, soon: known && left <= SOON };
	});
	return { items, monthly: items.reduce((sum, item) => sum + item.monthly, 0) };
}

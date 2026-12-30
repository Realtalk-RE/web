import { LANDLORD_MARKUP } from '#lib/calculators/costs.js';
import { REPAIR_SIZE } from './bigRepairs.js';

const UPKEEP = [
	{ from: 2020, yearly: 214 },
	{ from: 2010, yearly: 792 },
	{ from: 0, yearly: 1217 }
];
const SIZE_PULL = 0.5;
const SMALLEST = 875;
const BIGGEST = 4500;
const PRICE_PULL = 0.5;
const SINCE_2022 = 1.38;

export function upkeepCost({ sqft = 0, built = 0 }) {
	const size = Math.min(BIGGEST, Math.max(SMALLEST, sqft || REPAIR_SIZE));
	const { yearly } = UPKEEP.find(({ from }) => built >= from);
	return (yearly * (size / REPAIR_SIZE) ** SIZE_PULL) / 12;
}

export const landlordInsurance = ({ bill, value }, price) =>
	(bill * SINCE_2022 * LANDLORD_MARKUP * (price / value) ** PRICE_PULL) / 12;

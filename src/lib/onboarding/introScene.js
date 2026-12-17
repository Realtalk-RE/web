import { formatValue } from '../components/Calculator/calculators.js';
import { cashFlowReceipt } from './flow.js';

export const BEATS = [
	{ id: 'news', label: 'News', icon: 'today', hold: 2800 },
	{ id: 'map', label: 'Map', icon: 'map', hold: 2800 },
	{ id: 'numbers', label: 'Numbers', icon: 'calculator', hold: 3400 },
	{ id: 'owners', label: 'Owners', icon: 'people', hold: 4200 }
];

export const LAST_BEAT = BEATS.length - 1;

export const afterBeat = (beat) => (beat + 1) % BEATS.length;

export const HOME = {
	kind: 'Duplex',
	city: 'Indianapolis',
	price: 289000,
	pin: '$289k',
	image: '/design/homes/indy-duplex.svg',
	monthly_rent: 2700,
	monthly_mortgage: 1370,
	monthly_expenses: 980
};

export const STORY = {
	city: 'IND',
	title: 'Rents here are rising faster than prices',
	dek: 'What that means if you are looking at a duplex.',
	meta: 'Example story'
};

export const OWNER = {
	name: 'Ravi, example owner',
	image: '/design/people/ravi_fourplex.svg',
	says: 'Ask how old the roof is before you make an offer.'
};

export function numbersFor(home) {
	const { receipt, summary } = cashFlowReceipt(home);
	return {
		lines: receipt.groups
			.flatMap((group) => group.lines)
			.map((line) => ({
				label: line.label,
				value: `${line.kind === 'in' ? '+' : '−'}${formatValue(line.amount)}`
			})),
		left: formatValue(summary.value)
	};
}

export const SCENE_LABEL =
	'An example of RealTalk at work. You read a local news story, find a duplex on the map, see what it leaves each month after the mortgage and other costs, and get a tip from someone who owns one.';

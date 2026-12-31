import { stateOfZip } from '#lib/estimators/zipState.js';
import hoodData from './hoods.json';
import bills from './zip-insurance.json';

const CENSUS_YEAR = 2024;

const homes = new Map();
for (const hoods of Object.values(hoodData.hoods))
	for (const { id, metrics } of hoods)
		homes.set(id, {
			tax_rate: metrics.property_tax_rate ?? null,
			built: metrics.median_home_age ? CENSUS_YEAR - metrics.median_home_age : null,
			value: metrics.median_price ?? null
		});

export function zipHome(zip) {
	const { value = null, ...home } = homes.get(zip) ?? { tax_rate: null, built: null };
	const state = bills.states[stateOfZip(zip)];
	if (!state) return homes.has(zip) ? { ...home, insurance: null } : null;
	const [bill, stateValue] = state;
	const local = Boolean(value && bills.zips[zip]);
	return {
		...home,
		insurance: { bill: local ? bills.zips[zip] : bill, value: local ? value : stateValue, local }
	};
}

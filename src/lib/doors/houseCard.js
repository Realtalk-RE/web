import { cardCalculation } from '#lib/vault/dealCard.js';
import { isBlank } from './numbers.js';

const MADE_HERE = 'deal_owned';

const rounded = (n) => Math.round(n * 100) / 100;

export function missingForCard(house) {
	const [loan] = house.loans;
	return [
		!house.paid && { label: 'purchase price', step: 'house' },
		loan && isBlank(house.put.down) && { label: 'down payment', step: 'cash' },
		loan && isBlank(loan.rate) && { label: 'interest rate', step: 'loan' },
		isBlank(house.rent) && { label: 'rent', step: 'costs' },
		isBlank(house.costs.tax) && { label: 'property tax', step: 'costs' },
		isBlank(house.costs.insurance) && { label: 'insurance', step: 'costs' }
	].filter(Boolean);
}

export const billsInHoa = (house) => (house.costs.utilities || 0) + (house.costs.other || 0) > 0;

export function cardFromHouse(house) {
	const { costs, put, size } = house;
	const [loan] = house.loans;
	const values = {
		price: house.paid,
		down: loan ? Math.min(100, rounded((put.down / house.paid) * 100)) : 100,
		rate: loan?.rate,
		term: loan?.type === '15-yr fixed' ? 15 : 30,
		loanClosing: isBlank(put.misc) ? '' : Math.max(0, put.misc - (put.credit || 0)),
		rehab: put.rehab,
		rent: house.rent,
		tax: rounded(costs.tax / 12),
		ins: rounded(costs.insurance / 12),
		hoa: (costs.hoa || 0) + (costs.utilities || 0) + (costs.other || 0),
		management: costs.management || 0,
		vacancy: costs.vacancy || 0,
		maintenance: costs.repairs || 0,
		capex: 0,
		sqft: size.sqft,
		beds: size.beds,
		homeBaths: size.baths
	};
	const address = [house.address, house.city].filter(Boolean).join(', ');
	return { ...cardCalculation('cash-flow', values, address, house.image), [MADE_HERE]: '1' };
}

export const madeFromHouse = (card) => !!card?.[MADE_HERE];

export function cardIsBehind(house) {
	if (!madeFromHouse(house.card) || missingForCard(house).length) return false;
	const fresh = cardFromHouse(house);
	const keys = new Set([...Object.keys(fresh), ...Object.keys(house.card)]);
	return [...keys].some((key) => fresh[key] !== house.card[key]);
}

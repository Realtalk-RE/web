import price from './art/price.svg';
import down from './art/down.svg';
import rate from './art/rate.svg';
import rent from './art/rent.svg';
import tax from './art/tax.svg';
import insurance from './art/insurance.svg';

const ART_BY_KEY = { price, down, rate, term: rate, rent, tax, ins: insurance };

export function artFor(step) {
	if (ART_BY_KEY[step.key]) return ART_BY_KEY[step.key];
	if (step.suffix?.includes('%')) return rate;
	if (step.suffix === '/mo') return rent;
	return price;
}

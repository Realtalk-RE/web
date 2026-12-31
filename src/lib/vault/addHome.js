import { addressKey, saveProperty, tidyAddress } from '#lib/calculators/savedProperties.js';
import { listDeals, setStage } from './deals.js';

export function fullAddress(found) {
	const region = [found.state, found.zipCode].filter(Boolean).join(' ');
	return tidyAddress([found.address || found.title, found.city, region].filter(Boolean).join(', '));
}

export function saveFound(found, address = fullAddress(found)) {
	saveProperty({
		address,
		price: found.price ? String(found.price) : '',
		rent: found.rentEstimate ? String(found.rentEstimate) : '',
		image: found.imageUrl ?? '',
		details: {
			bedrooms: found.bedrooms,
			bathrooms: found.bathrooms,
			squareFeet: found.squareFeet,
			propertyType: found.propertyType
		}
	});
	return address;
}

export const dealAt = (address) => {
	const key = addressKey(address);
	return key
		? listDeals().find((deal) => addressKey(deal.address || deal.title) === key)
		: undefined;
};

export function moveToAnalyze(address) {
	const deal = dealAt(address);
	if (deal?.stage !== 'watch') return deal;
	setStage(deal.id, 'analyze');
	return dealAt(address);
}

export const looksLikeAddress = (text) => /^\d+\S*\s+[a-z0-9]/i.test(String(text).trim());

export function addByAddress(text) {
	const address = tidyAddress(text);
	const known = moveToAnalyze(address);
	if (known) return { deal: known, existed: true };
	saveProperty({ address });
	return { deal: moveToAnalyze(address), existed: false };
}

export async function fillIn(address, lookup) {
	const found = await lookup(address).catch(() => null);
	const deal = found && dealAt(address);
	if (!deal || deal.numbers.price || deal.numbers.rent) return false;
	saveFound(found, deal.address);
	return true;
}

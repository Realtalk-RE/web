import { cardCalculation, dealCardCalculation } from '#lib/vault/dealCard.js';
import { assetFromCalculator } from './assets.js';
import { splitPlace } from './places.js';
import { amountOf, blankDraft, detailsFrom, houseFromProperty, newLoan } from './record.js';
import { sameHouse } from './importer.js';

const text = (n) => (n === null ? '' : String(Math.round(n * 100) / 100));

export function valuesOf(deal) {
	if (deal.calc) return deal.calc.values;
	const details = Object.fromEntries(
		Object.entries(deal.details ?? {}).filter(([, value]) => typeof value !== 'object')
	);
	return { ...details, ...deal.numbers };
}

function placeOf(title) {
	const parts = title.split(',').map((part) => part.trim());
	if (parts.length < 2 || !/^\d+\s/.test(parts[0])) return { address: '', city: '' };
	const { rest, state } = splitPlace(parts.slice(1).join(', '));
	return { address: parts[0], city: [...rest, state].filter(Boolean).join(', ') };
}

const loanTypeFor = (term) =>
	Number(term) === 15 ? '15-yr fixed' : Number(term || 30) === 30 ? '30-yr fixed' : '';

export function draftFromDeal(deal) {
	const values = valuesOf(deal);
	const n = (key) => amountOf(values[key]);
	const yearly = (key) => (n(key) === null ? '' : text(n(key) * 12));
	const price = n('price');
	const down = n('down');
	const draft = { ...blankDraft(), ...placeOf(deal.title), image: deal.image ?? '' };
	draft.use = assetFromCalculator(deal.calc?.id);
	draft.paid = text(price);
	if (price && down !== null && down <= 100) draft.down = text(Math.round((price * down) / 100));
	draft.rehab = text(n('rehab'));
	draft.misc = text(n('loanClosing'));
	draft.rent = text(n('rent'));
	draft.tax = yearly('tax');
	draft.insurance = yearly('ins');
	draft.hoa = text(n('hoa'));
	draft.vacancy = text(n('vacancy'));
	if (n('maintenance') !== null || n('capex') !== null)
		draft.repairs = text((n('maintenance') || 0) + (n('capex') || 0));
	if (n('management')) {
		draft.managedBy = 'company';
		draft.management = text(n('management'));
	}
	draft.sqft = text(n('sqft'));
	draft.beds = text(n('beds'));
	draft.baths = text(n('homeBaths') ?? n('baths'));
	if (down === 100) draft.hasLoan = 'no';
	else if (n('rate') !== null) {
		draft.hasLoan = 'yes';
		draft.loans = [
			{ ...newLoan(loanTypeFor(values.term) || '30-yr fixed'), rate: text(n('rate')) }
		];
	}
	draft.card = price
		? (dealCardCalculation(deal) ??
			cardCalculation('cash-flow', values, deal.title, deal.image ?? ''))
		: null;
	return draft;
}

export function detailsForDeal(property, deal) {
	const house = houseFromProperty(property);
	const draft = draftFromDeal(deal);
	const rate = amountOf(draft.loans[0]?.rate);
	return detailsFrom({
		...house,
		use: draft.use,
		put: {
			down: amountOf(draft.down),
			rehab: amountOf(draft.rehab),
			misc: amountOf(draft.misc),
			credit: null
		},
		size: {
			sqft: amountOf(draft.sqft),
			beds: amountOf(draft.beds),
			baths: amountOf(draft.baths)
		},
		loans: house.loans.map((loan) => ({ ...loan, type: draft.loans[0]?.type ?? loan.type, rate })),
		image: draft.image,
		card: draft.card
	});
}

export const dealsToOffer = (deals, houses) =>
	deals.filter((deal) => {
		if (deal.stage === 'vault' || deal.stage === 'passed') return false;
		const { address, city } = placeOf(deal.title);
		return !address || !houses.some((house) => sameHouse(house, { address, city }));
	});

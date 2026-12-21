export const HOUSE_ART = '/design/homes/mesa-ranch.svg';

export const amount = (value) => {
	const n = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
	return Number.isFinite(n) && n > 0 ? n : 0;
};

export const money = (n) => (n ? `$${Math.round(n).toLocaleString('en-US')}` : '—');

export const shortMoney = (n) =>
	n
		? `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)}`
		: '';

export const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;

const placeOf = (title) => title.split(',').slice(1).join(',').trim();
const streetOf = (title) => title.split(',')[0].trim();

export function watchHomes(deals) {
	return deals
		.filter((deal) => deal.stage === 'watch')
		.map((deal) => ({
			id: deal.id,
			title: deal.kind === 'property' ? streetOf(deal.title) : deal.title,
			sub: deal.kind === 'property' ? placeOf(deal.title) : deal.sub,
			image: deal.image || HOUSE_ART,
			href: dealHref(deal),
			numbersHref: deal.href,
			price: amount(deal.numbers?.price),
			rent: amount(deal.numbers?.rent),
			added: String(deal.addedAt ?? ''),
			address: deal.kind === 'property' ? deal.title : '',
			details: deal.details ?? null,
			contact: deal.contact,
			deal
		}))
		.sort((x, y) => y.added.localeCompare(x.added));
}

export function addedText(at) {
	const date = at ? new Date(at) : null;
	return date && !Number.isNaN(date.getTime())
		? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
		: '—';
}

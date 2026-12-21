import { request } from './data.js';

export const HOME_FEED = 'feed';
export const SHORT_TERM_CALCULATOR = 'short_term';

export const PLACEMENTS = [
	{ id: HOME_FEED, label: 'Home feed' },
	{ id: SHORT_TERM_CALCULATOR, label: 'Short-term calculator' }
];

export const PICTURES = [
	{
		id: '/ads/better-guests-request.webp',
		label: 'Guest request',
		alt: 'Example Better Guests request from Sam, a verified guest rated 4.9, with Deny and Approve buttons'
	},
	{
		id: '/ads/better-guests-otter.webp',
		label: 'Otter family',
		alt: 'The Better Guests otter family with suitcases in front of three cottages, under the Better Guests logo'
	}
];

export const WINDOWS = [
	{ id: '7', label: '7 days' },
	{ id: '30', label: '30 days' },
	{ id: '90', label: '90 days' }
];

export const LIMITS = { sponsor: 40, headline: 60, body: 120, cta: 20 };

export const BLANK_AD = {
	sponsor: 'Better Guests',
	headline: '',
	body: '',
	cta: 'Learn more',
	url: '',
	image: PICTURES[0].id,
	placements: [HOME_FEED]
};

const count = (n) => n.toLocaleString('en-US');

export const altFor = (image) => PICTURES.find((picture) => picture.id === image)?.alt ?? '';

export const placementNames = (placements) =>
	PLACEMENTS.filter((place) => placements.includes(place.id))
		.map((place) => place.label)
		.join(', ');

export function clickRate({ views, clicks }) {
	if (!views) return '–';
	return (clicks / views).toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 1 });
}

export const statLine = (ad) =>
	`${count(ad.views)} views · ${count(ad.clicks)} clicks · ${clickRate(ad)} click rate`;

const dayLabel = (day) =>
	new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});

export function totals(days) {
	return days.reduce(
		(sum, day) => ({ views: sum.views + day.views, clicks: sum.clicks + day.clicks }),
		{ views: 0, clicks: 0 }
	);
}

export function dailyChart(days) {
	const labels = days.map(({ day }) => dayLabel(day));
	const middle = labels[Math.floor((labels.length - 1) / 2)];
	return {
		views: days.map((day) => day.views),
		clicks: days.map((day) => day.clicks),
		max: Math.max(1, ...days.flatMap((day) => [day.views, day.clicks])),
		tips: days.map(
			(day, i) => `${labels[i]} · ${count(day.views)} views · ${count(day.clicks)} clicks`
		),
		xTicks: labels.length ? [labels[0], middle, labels.at(-1)] : []
	};
}

export async function fetchHouseAd(placement) {
	const response = await fetch(`/api/v1/house-ads?placement=${placement}`);
	if (!response.ok) return null;
	return (await response.json()).ad ?? null;
}

const counted = new Set();

export function countView(ad, placement) {
	const key = `${ad.id} ${placement}`;
	if (counted.has(key)) return;
	counted.add(key);
	fetch(`/api/v1/house-ads/${ad.id}/view`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ placement }),
		keepalive: true
	}).catch(() => counted.delete(key));
}

export const getHouseReport = (days) => request('GET', `/api/v1/review/house-ads?days=${days}`);

export const createHouseAd = (fields) => request('POST', '/api/v1/review/house-ads', fields);

export const editHouseAd = (id, fields) => request('PUT', `/api/v1/review/house-ads/${id}`, fields);

export const setHouseAdStatus = (id, status) =>
	request('PUT', `/api/v1/review/house-ads/${id}/status`, { status });

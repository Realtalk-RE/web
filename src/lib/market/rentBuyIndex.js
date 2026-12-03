import { markets } from '#lib/market/markets.js';

export const NATIONAL = 'US';
export const STORAGE_KEY = 'rt-rent-buy-votes';
export const MONTHS = 12;

const MIN_SHARE = 0.38;
const SHARE_SPREAD = 0.24;
const MIN_VOTES = 180;
const VOTE_SPREAD = 440;
const NATIONAL_SCALE = 25;
const WALK_STEP = 0.025;

const seed = (code) => [...code].reduce((sum, ch, i) => sum + ch.charCodeAt(0) * (i + 7), 0);
const unit = (n) => {
	const x = Math.sin(n * 12.9898) * 43758.5453;
	return x - Math.floor(x);
};

function cityBaseline(code) {
	const s = seed(code);
	const total = MIN_VOTES + Math.floor(unit(s) * VOTE_SPREAD);
	const buy = Math.round(total * (MIN_SHARE + unit(s + 1) * SHARE_SPREAD));
	return { buy, rent: total - buy };
}

function baseline(code) {
	if (code !== NATIONAL) return cityBaseline(code);
	const sum = markets.reduce(
		(acc, m) => {
			const b = cityBaseline(m.code);
			return { buy: acc.buy + b.buy, rent: acc.rent + b.rent };
		},
		{ buy: 0, rent: 0 }
	);
	return { buy: sum.buy * NATIONAL_SCALE, rent: sum.rent * NATIONAL_SCALE };
}

export function tally(code, votes, server) {
	const base = baseline(code);
	if (server) {
		const counted = server[code] ?? { buy: 0, rent: 0 };
		return { buy: base.buy + counted.buy, rent: base.rent + counted.rent };
	}
	const counted = code === NATIONAL ? Object.values(votes) : votes[code] ? [votes[code]] : [];
	return {
		buy: base.buy + counted.filter((v) => v === 'buy').length,
		rent: base.rent + counted.filter((v) => v === 'rent').length
	};
}

export const indexOf = ({ buy, rent }) => Math.round((buy / (buy + rent)) * 100);

function history(code) {
	const base = baseline(code);
	const end = base.buy / (base.buy + base.rent);
	const s = seed(code);
	const shares = [end];
	for (let i = 1; i < MONTHS; i++) {
		const drift = (unit(s + i * 3) - 0.5) * 2 * WALK_STEP;
		shares.unshift(Math.min(0.9, Math.max(0.1, shares[0] + drift)));
	}
	return shares.slice(0, MONTHS - 1).map((v) => Math.round(v * 100));
}

const monthLabel = (date, opts) => date.toLocaleDateString('en-US', opts);

export function toIndexChart({ code, name, votes, server = null, now = new Date() }) {
	const counts = tally(code, votes, server);
	const index = indexOf(counts);
	const points = [...history(code), index];
	const months = points.map(
		(_, i) => new Date(now.getFullYear(), now.getMonth() - (points.length - 1 - i), 1)
	);
	const diff = index - points[0];
	const total = counts.buy + counts.rent;
	return {
		title: `Buy or rent · ${name}`,
		value: `${index}`,
		change: `${Math.abs(diff)} pts since ${monthLabel(months[0], { month: 'short' })}`,
		up: diff >= 0,
		points,
		min: 0,
		max: 100,
		yTicks: ['100', '50', '0'],
		xTicks: [
			`${monthLabel(months[0], { month: 'short' })} ’${String(months[0].getFullYear()).slice(2)}`,
			monthLabel(months[Math.floor((points.length - 1) / 2)], { month: 'short' }),
			monthLabel(months[points.length - 1], { month: 'short' })
		],
		rentPoints: points.map((v) => 100 - v),
		tips: months.map(
			(d, i) =>
				`${monthLabel(d, { month: 'short', year: 'numeric' })} · Buy ${points[i]}% · Rent ${100 - points[i]}%`
		),
		label: `${name} buy-or-rent index, ${index} out of 100. Above 50 leans buy, below 50 leans rent.`,
		index,
		total,
		buyPct: index,
		rentPct: 100 - index
	};
}

export function loadVotes(storage) {
	try {
		const parsed = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
		return parsed && typeof parsed === 'object' ? parsed : {};
	} catch {
		return {};
	}
}

export function saveVotes(storage, votes) {
	storage.setItem(STORAGE_KEY, JSON.stringify(votes));
}

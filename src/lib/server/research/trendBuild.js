/**
 * Monthly market lines for Your market: home prices, rent, days on market, homes for sale and
 * new supply (new listings each month), the last 25 months for each research market.
 *
 * Both scripts/research/trends.mjs (writes trends.json, the copy that ships with the site) and
 * the live web service (live.js, which re-reads the sources every day) build from here, so the
 * two can never disagree. Plain JavaScript with no SvelteKit imports, so Node can run it alone.
 */

export const MONTHS = 25;

export const URLS = {
	zhvi: 'https://files.zillowstatic.com/research/public_csvs/zhvi/Metro_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	zori: 'https://files.zillowstatic.com/research/public_csvs/zori/Metro_zori_uc_sfrcondomfr_sm_month.csv',
	realtor:
		'https://econdata.s3-us-west-2.amazonaws.com/Reports/Core/RDC_Inventory_Core_Metrics_Metro_History.csv'
};

const ZILLOW = { name: 'Zillow Research', url: 'https://www.zillow.com/research/data/' };
const REALTOR = {
	name: 'Realtor.com Economic Research',
	url: 'https://www.realtor.com/research/data/'
};

export const SOURCES = {
	price: { ...ZILLOW, name: 'Zillow Home Value Index' },
	rent: { ...ZILLOW, name: 'Zillow Observed Rent Index' },
	dom: REALTOR,
	inventory: REALTOR,
	supply: REALTOR
};

/** One CSV line into its fields, honoring quoted commas. */
export function csvLine(line) {
	const out = [];
	let cur = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === '"') quoted = !quoted;
		else if (c === ',' && !quoted) {
			out.push(cur);
			cur = '';
		} else cur += c;
	}
	out.push(cur);
	return out;
}

/** Walk a CSV a line at a time without keeping the rows, so a 35 MB file stays cheap. */
function eachRow(text, onRow) {
	let start = text.charCodeAt(0) === 0xfeff ? 1 : 0;
	let head = null;
	while (start < text.length) {
		let end = text.indexOf('\n', start);
		if (end === -1) end = text.length;
		const line = text.slice(start, text[end - 1] === '\r' ? end - 1 : end);
		start = end + 1;
		if (!line) continue;
		const cells = csvLine(line);
		if (!head) head = cells;
		else onRow(cells, head);
	}
}

function num(v) {
	if (v === undefined || v === '' || v === null) return null;
	const n = Number(String(v).replace(/[,+]/g, ''));
	return Number.isFinite(n) && n >= 0 ? n : null;
}

function slug(s) {
	return s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const zillowKey = (city, st) => `${slug(city)}|${(st ?? '').trim()}`;

/** A Zillow metro file: `city|ST` → Map(YYYY-MM → value). */
export function parseZillow(text) {
	const out = new Map();
	let monthCols = null;
	let col = null;
	eachRow(text, (cells, head) => {
		if (!monthCols) {
			monthCols = head
				.map((h, i) => (/^\d{4}-\d{2}-\d{2}$/.test(h) ? [i, h.slice(0, 7)] : null))
				.filter(Boolean)
				.slice(-MONTHS - 1);
			col = Object.fromEntries(head.map((h, i) => [h, i]));
		}
		if (cells[col.RegionType] !== 'msa') return;
		const [city, st] = cells[col.RegionName].split(/,\s*/);
		const series = new Map();
		for (const [i, month] of monthCols) {
			const v = num(cells[i]);
			if (v !== null) series.set(month, Math.round(v));
		}
		out.set(zillowKey(city.split('-')[0], st), series);
	});
	return out;
}

/** Realtor.com's metro history: cbsa → Map(YYYY-MM → value) for each figure. */
export function parseRealtor(text) {
	const dom = new Map();
	const inventory = new Map();
	const supply = new Map();
	let col = null;
	eachRow(text, (cells, head) => {
		col ??= Object.fromEntries(head.map((h, i) => [h, i]));
		const yyyymm = cells[col.month_date_yyyymm] ?? '';
		const cbsa = cells[col.cbsa_code];
		if (!/^\d{6}$/.test(yyyymm) || !cbsa) return;
		const month = `${yyyymm.slice(0, 4)}-${yyyymm.slice(4)}`;
		const add = (map, value) => {
			if (value === null) return;
			if (!map.has(cbsa)) map.set(cbsa, new Map());
			map.get(cbsa).set(month, Math.round(value));
		};
		add(dom, num(cells[col.median_days_on_market]));
		add(inventory, num(cells[col.active_listing_count]));
		add(supply, num(cells[col.new_listing_count]));
	});
	return { dom, inventory, supply };
}

function lastMonths(series) {
	if (!series?.size) return null;
	const months = [...series.keys()].sort().slice(-MONTHS);
	if (months.length < 2) return null;
	return { start: months[0], values: months.map((m) => series.get(m)) };
}

function latestMonth(maps) {
	let latest = null;
	for (const map of maps)
		for (const series of map.values())
			for (const m of series.keys()) if (!latest || m > latest) latest = m;
	return latest;
}

/**
 * The trends.json body from the three source files' text.
 * `markets` is markets.json's list (id, name, state, full_name, cbsa).
 */
export function buildTrends(markets, { zhvi, zori, realtor }) {
	const price = parseZillow(zhvi);
	const rent = parseZillow(zori);
	const rdc = parseRealtor(realtor);

	const out = {};
	const matched = { price: 0, rent: 0, dom: 0, inventory: 0, supply: 0 };
	for (const m of markets) {
		const keys = [
			zillowKey(m.full_name.split(/,\s*/)[0].split(/--|-/)[0].split('/')[0], m.state),
			zillowKey(m.name, m.state)
		];
		const fromZillow = (z) => keys.map((k) => z.get(k)).find(Boolean);
		const lines = {
			price: lastMonths(fromZillow(price)),
			rent: lastMonths(fromZillow(rent)),
			dom: lastMonths(rdc.dom.get(m.cbsa)),
			inventory: lastMonths(rdc.inventory.get(m.cbsa)),
			supply: lastMonths(rdc.supply.get(m.cbsa))
		};
		const kept = Object.fromEntries(Object.entries(lines).filter(([, v]) => v));
		for (const k of Object.keys(kept)) matched[k]++;
		if (Object.keys(kept).length) out[m.id] = kept;
	}

	return {
		built: new Date().toISOString().slice(0, 10),
		as_of: { zillow: latestMonth([price, rent]), realtor: latestMonth([rdc.dom]) },
		sources: SOURCES,
		markets: out,
		matched
	};
}

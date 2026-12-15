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
	supply: REALTOR,
	sales: REALTOR
};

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

export function parseRealtor(text) {
	const dom = new Map();
	const inventory = new Map();
	const supply = new Map();
	const sales = new Map();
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
		add(sales, num(cells[col.pending_listing_count]));
	});
	return { dom, inventory, supply, sales };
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

export function buildTrends(markets, { zhvi, zori, realtor }) {
	const price = parseZillow(zhvi);
	const rent = parseZillow(zori);
	const rdc = parseRealtor(realtor);

	const out = {};
	const matched = { price: 0, rent: 0, dom: 0, inventory: 0, supply: 0, sales: 0 };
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
			supply: lastMonths(rdc.supply.get(m.cbsa)),
			sales: lastMonths(rdc.sales.get(m.cbsa))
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

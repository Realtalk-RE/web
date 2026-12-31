export const ZIP_PRICE_SOURCE = {
	name: 'Realtor.com Economic Research, listings by zip code',
	url: 'https://www.realtor.com/research/data/'
};

export const ZILLOW_ZIP_SOURCE = {
	name: 'Zillow Research, home values by zip code',
	url: 'https://www.zillow.com/research/data/'
};

export const MIN_LISTINGS = 3;

export const ZILLOW_ZIP_FILES = {
	top: 'Zip_zhvi_uc_sfrcondo_tier_0.67_1.0_sm_sa_month.csv',
	beds1: 'Zip_zhvi_bdrmcnt_1_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	beds2: 'Zip_zhvi_bdrmcnt_2_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	beds3: 'Zip_zhvi_bdrmcnt_3_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	beds4: 'Zip_zhvi_bdrmcnt_4_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	beds5: 'Zip_zhvi_bdrmcnt_5_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv'
};

export const ZILLOW_KEYS = Object.keys(ZILLOW_ZIP_FILES);

export function parseZillowZip(text, roundTo = 100) {
	const lines = text.split(/\r?\n/).filter(Boolean);
	const head = splitRow(lines[0]);
	const zipAt = head.indexOf('RegionName');
	const firstDate = head.findIndex((h) => /^\d{4}-\d{2}-\d{2}$/.test(h));
	const values = {};
	let month = '';
	for (const line of lines.slice(1)) {
		const row = splitRow(line);
		const zip = (row[zipAt] ?? '').padStart(5, '0');
		if (!/^\d{5}$/.test(zip)) continue;
		for (let i = row.length - 1; i >= Math.max(firstDate, head.length - 3); i--) {
			const value = Number(row[i]);
			if (row[i] !== '' && value > 0) {
				values[zip] = Math.round(value / roundTo) * roundTo;
				if (head[i] > month) month = head[i];
				break;
			}
		}
	}
	return { month: month.slice(0, 7), values };
}

export function mergeZillow(parsed) {
	const zips = {};
	let as_of = '';
	ZILLOW_KEYS.forEach((key, at) => {
		const found = parsed[key];
		if (!found) return;
		if (found.month > as_of) as_of = found.month;
		for (const [zip, value] of Object.entries(found.values)) {
			zips[zip] ??= ZILLOW_KEYS.map(() => 0);
			zips[zip][at] = value;
		}
	});
	return { as_of, source: ZILLOW_ZIP_SOURCE, zips };
}

function splitRow(line) {
	const cells = [];
	let cell = '';
	let quoted = false;
	for (const ch of line) {
		if (ch === '"') quoted = !quoted;
		else if (ch === ',' && !quoted) {
			cells.push(cell);
			cell = '';
		} else cell += ch;
	}
	cells.push(cell);
	return cells;
}

export function parseZipPrices(text) {
	const lines = text.split(/\r?\n/).filter(Boolean);
	const head = splitRow(lines[0]);
	const col = (name) => head.indexOf(name);
	const at = {
		month: col('month_date_yyyymm'),
		zip: col('postal_code'),
		name: col('zip_name'),
		perSqft: col('median_listing_price_per_square_foot'),
		perSqftYy: col('median_listing_price_per_square_foot_yy'),
		sqft: col('median_square_feet'),
		listings: col('active_listing_count')
	};
	const zips = {};
	let month = '';
	for (const line of lines.slice(1)) {
		const row = splitRow(line);
		const zip = (row[at.zip] ?? '').padStart(5, '0');
		const perSqft = Number(row[at.perSqft]);
		const listings = Number(row[at.listings]);
		if (!/^\d{5}$/.test(zip) || !(perSqft > 0) || !(listings >= MIN_LISTINGS)) continue;
		month = month || row[at.month];
		const yy = Number(row[at.perSqftYy]);
		zips[zip] = [
			Math.round(perSqft),
			Math.round(Number(row[at.sqft]) || 0),
			listings,
			Number.isFinite(yy) && row[at.perSqftYy] !== '' ? Math.round(yy * 1000) / 10 : null,
			row[at.name] ?? ''
		];
	}
	const as_of = month ? `${month.slice(0, 4)}-${month.slice(4, 6)}` : '';
	return { as_of, source: ZIP_PRICE_SOURCE, zips };
}

function zillowFor(zillow, zip) {
	const row = zillow?.zips?.[zip];
	if (!row) return null;
	const pick = (key) => row[ZILLOW_KEYS.indexOf(key)] || null;
	return {
		top: pick('top'),
		byBeds: [1, 2, 3, 4, 5].map((beds) => pick(`beds${beds}`)),
		as_of: zillow.as_of,
		source: zillow.source
	};
}

export function zipPrice(data, zip) {
	const row = data?.zips?.[zip];
	const zillow = zillowFor(data?.zillow, zip);
	if (!row && !zillow) return null;
	const [perSqft, medianSqft, listings, yearChange, place] = row ?? [0, 0, 0, null, ''];
	return {
		zip,
		place,
		perSqft,
		medianSqft,
		listings,
		yearChange,
		as_of: data.as_of,
		source: data.source,
		zillow
	};
}

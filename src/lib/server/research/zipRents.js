export const ZILLOW_RENT_FILE = 'Zip_zori_uc_sfrcondomfr_sm_month.csv';
export const RENTER_BEDS_TABLE = 'b25042';
export const FEWEST_RENTED_HOMES = 50;
const FIRST_RENTER_COLUMN = 10;
const BED_GROUPS = 6;
const ZIP_ROW = '860Z200US';

export function parseRenterBeds(lines) {
	const [head, ...rows] = lines.filter(Boolean).map((line) => line.split('|'));
	const columns = Array.from({ length: BED_GROUPS }, (_, i) =>
		head.indexOf(`B25042_E${String(FIRST_RENTER_COLUMN + i).padStart(3, '0')}`)
	);
	const zips = {};
	for (const row of rows) {
		if (!row[0].startsWith(ZIP_ROW)) continue;
		const homes = columns.map((at) => Math.max(0, Number(row[at]) || 0));
		const total = homes.reduce((sum, n) => sum + n, 0);
		if (total < FEWEST_RENTED_HOMES) continue;
		zips[row[0].slice(ZIP_ROW.length)] = homes.map((n) => Math.round((n / total) * 100));
	}
	return zips;
}

export function mergeZipRents(rents, renterBeds) {
	const zips = {};
	for (const [zip, rent] of Object.entries(rents.values))
		if (renterBeds[zip]) zips[zip] = [rent, ...renterBeds[zip]];
	return { as_of: rents.month, zips };
}

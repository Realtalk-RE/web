const LOWEST = 0.4;
const HIGHEST = 4;

const middle = (list) => {
	const sorted = [...list].sort((a, b) => a - b);
	const at = sorted.length >> 1;
	return sorted.length % 2 ? sorted[at] : (sorted[at - 1] + sorted[at]) / 2;
};

const average = (rows, pick) => {
	const homes = rows.reduce((sum, row) => sum + row.owners, 0);
	return rows.reduce((sum, row) => sum + pick(row) * row.owners, 0) / homes;
};

export function buildZipInsurance(bills, homes, stateOf) {
	const years = [...new Set(Object.values(bills).flatMap((row) => Object.keys(row)))].sort();
	const latest = years.at(-1);
	const byState = {};
	for (const [zip, row] of Object.entries(bills)) {
		const home = homes[zip];
		const state = stateOf(zip);
		if (state && home?.owners && home.value && years.every((year) => row[year]))
			(byState[state] ??= []).push({ ...home, row });
	}
	const states = {};
	const usual = {};
	for (const [state, rows] of Object.entries(byState)) {
		usual[state] = Object.fromEntries(years.map((y) => [y, average(rows, ({ row }) => row[y])]));
		states[state] = [Math.round(usual[state][latest]), Math.round(average(rows, (r) => r.value))];
	}
	const zips = {};
	for (const [zip, row] of Object.entries(bills)) {
		const state = usual[stateOf(zip)];
		if (!state) continue;
		const times = middle(Object.entries(row).map(([year, bill]) => bill / state[year]));
		zips[zip] = Math.round(state[latest] * Math.min(HIGHEST, Math.max(LOWEST, times)));
	}
	return { year: Number(latest), states, zips };
}

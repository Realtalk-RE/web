import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const outFile = path.join(
	path.dirname(fileURLToPath(import.meta.url)),
	'../static/data/market-history.json'
);

const series = {
	appreciation: {
		id: 'USSTHPI',
		kind: 'growth',
		name: 'FHFA House Price Index, US, all transactions'
	},
	rentGrowth: {
		id: 'CUSR0000SEHA',
		kind: 'growth',
		name: 'CPI rent of primary residence, US city average'
	},
	inflation: { id: 'CPIAUCSL', kind: 'growth', name: 'CPI all items, US city average' },
	mortgageRate: {
		id: 'MORTGAGE30US',
		kind: 'level',
		name: 'Freddie Mac 30-year fixed mortgage rate'
	}
};

const ATTEMPTS = 4;
const TIMEOUT_SECONDS = 60;
const execFileAsync = promisify(execFile);

async function fetchText(id) {
	for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
		try {
			const { stdout } = await execFileAsync(
				'curl',
				[
					'-sfS',
					'-m',
					String(TIMEOUT_SECONDS),
					`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}`
				],
				{ maxBuffer: 64 * 1024 * 1024 }
			);
			return stdout;
		} catch (error) {
			if (attempt === ATTEMPTS) throw error;
		}
	}
}

async function fetchCsv(id) {
	const rows = (await fetchText(id)).trim().split('\n').slice(1);
	return rows
		.map((row) => row.split(','))
		.filter(([, value]) => value !== '' && value !== '.')
		.map(([date, value]) => ({ date, year: Number(date.slice(0, 4)), value: Number(value) }))
		.filter((row) => Number.isFinite(row.value));
}

function annualAverages(rows, minCount) {
	const byYear = new Map();
	for (const { year, value } of rows) {
		const bucket = byYear.get(year) ?? [];
		bucket.push(value);
		byYear.set(year, bucket);
	}
	const averages = new Map();
	for (const [year, values] of byYear) {
		if (values.length >= minCount) {
			averages.set(year, values.reduce((a, b) => a + b, 0) / values.length);
		}
	}
	return averages;
}

const round = (n) => Math.round(n * 100) / 100;

function toGrowth(averages) {
	const growth = new Map();
	for (const [year, value] of averages) {
		const previous = averages.get(year - 1);
		if (previous) growth.set(year, round((value / previous - 1) * 100));
	}
	return growth;
}

const minimumCount = { USSTHPI: 4, CUSR0000SEHA: 12, CPIAUCSL: 12, MORTGAGE30US: 40 };

const byKey = {};
const asOfDates = [];
for (const [key, spec] of Object.entries(series)) {
	const rows = await fetchCsv(spec.id);
	const averages = annualAverages(rows, minimumCount[spec.id]);
	byKey[key] =
		spec.kind === 'growth'
			? toGrowth(averages)
			: new Map([...averages].map(([y, v]) => [y, round(v)]));
	asOfDates.push(rows.at(-1).date);
}

const years = [...byKey.appreciation.keys()]
	.filter((year) => Object.values(byKey).every((map) => map.has(year)))
	.sort((a, b) => a - b);

const output = {
	years,
	appreciation: years.map((y) => byKey.appreciation.get(y)),
	rentGrowth: years.map((y) => byKey.rentGrowth.get(y)),
	inflation: years.map((y) => byKey.inflation.get(y)),
	mortgageRate: years.map((y) => byKey.mortgageRate.get(y)),
	source: Object.values(series)
		.map((s) => `${s.name} (FRED ${s.id})`)
		.join('; '),
	asOf: asOfDates.sort().at(-1)
};

await mkdir(path.dirname(outFile), { recursive: true });
await writeFile(outFile, `${JSON.stringify(output, null, '\t')}\n`);
console.log(`${years[0]}-${years.at(-1)} written to ${outFile}`);

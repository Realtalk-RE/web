#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stateOfZip } from '../../src/lib/estimators/zipState.js';
import { buildZipInsurance } from '../../src/lib/server/research/zipInsurance.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RESEARCH = join(ROOT, 'src', 'lib', 'server', 'research');
const FILE = join(ROOT, '.cache', 'research', 'zip-insurance', 'treasury.xlsx');
const TREASURY =
	'https://home.treasury.gov/system/files/311/Supporting_Underlying_Metrics_and_Disclaimer_for_Analyses_of_US_Homeowners_Insurance_Markets_2018-2022.xlsx';
const SHEET = 'xl/worksheets/sheet3.xml';
const REFRESH = process.argv.includes('--refresh');

const saved = await stat(FILE).then(
	() => !REFRESH,
	() => false
);
if (!saved) {
	console.log('Downloading Treasury insurance bills by ZIP');
	const res = await fetch(TREASURY);
	if (!res.ok) throw new Error(`Treasury: ${res.status}`);
	await mkdir(dirname(FILE), { recursive: true });
	await writeFile(FILE, Buffer.from(await res.arrayBuffer()));
}

const bills = {};
const cell = (row, column) =>
	row.match(new RegExp(`<c r="${column}\\d+"[^>]*>(?:<f>.*?</f>)?<v>([^<]*)</v>`))?.[1];
function read(row) {
	const zip = cell(row, 'A')?.padStart(5, '0');
	const year = cell(row, 'B');
	const bill = Number(cell(row, 'G'));
	if (/^\d{5}$/.test(zip) && /^20\d\d$/.test(year) && bill > 0) (bills[zip] ??= {})[year] = bill;
}

const unzip = spawn('unzip', ['-p', FILE, SHEET]);
let rest = '';
for await (const chunk of unzip.stdout.setEncoding('utf8')) {
	const rows = (rest + chunk).split('</row>');
	rest = rows.pop();
	rows.forEach(read);
}

const { hoods } = JSON.parse(await readFile(join(RESEARCH, 'hoods.json'), 'utf8'));
const homes = {};
for (const { id, metrics: m } of Object.values(hoods).flat())
	if (m.renter_units && m.renter_share)
		homes[id] = {
			owners: (m.renter_units * (100 - m.renter_share)) / m.renter_share,
			value: m.median_price
		};

const built = buildZipInsurance(bills, homes, stateOfZip);
await writeFile(join(RESEARCH, 'zip-insurance.json'), JSON.stringify(built));
console.log(
	`zip-insurance.json: ${Object.keys(built.zips).length} zips, ${Object.keys(built.states).length} states, ${built.year}`
);

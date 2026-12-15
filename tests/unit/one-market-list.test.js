import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const COVERED_CODES = new Set(['PHX', 'AUS', 'DFW', 'IND', 'LAS']);
const CODES_PER_LIST_LIMIT = 3;
const SCANNED_ROOTS = ['src/lib', 'src/routes'];
const SKIPPED_DIRECTORIES = new Set(['src/lib/places']);
const SCANNED_EXTENSIONS = new Set(['.js', '.svelte']);
const SKIPPED_SUFFIXES = ['.e2e.js', '.test.js'];
const baseline = JSON.parse(
	readFileSync(path.join(webRoot, 'tests/unit/one-market-list-baseline.json'), 'utf8')
);

const IDENTIFIER_START = /[A-Za-z_$]/;
const IDENTIFIER_PART = /[A-Za-z0-9_$]/;
const WHITESPACE = /\s/;

function readQuoted(source, start) {
	const quote = source[start];
	let end = start + 1;
	while (end < source.length && source[end] !== quote && source[end] !== '\n') {
		end += source[end] === '\\' ? 2 : 1;
	}
	if (source[end] !== quote) return null;
	return { text: source.slice(start + 1, end), end: end + 1 };
}

function nextSignificant(source, from) {
	let index = from;
	while (index < source.length && WHITESPACE.test(source[index])) index += 1;
	return source[index];
}

export function listsWithCodes(source) {
	const containers = [];
	const offenders = [];
	let previous = '';
	let index = 0;

	function noteCode(code, isKey) {
		const container = containers[containers.length - 1];
		if (!container || !COVERED_CODES.has(code)) return;
		const afterListStart = previous === '[' || previous === ',';
		const afterObjectStart = previous === '{' || previous === ',';
		if (container.kind === 'array' && !isKey && afterListStart) container.codes.add(code);
		if (container.kind === 'object' && isKey && afterObjectStart) container.codes.add(code);
	}

	while (index < source.length) {
		const char = source[index];
		if (WHITESPACE.test(char)) {
			index += 1;
			continue;
		}
		if (char === "'" || char === '"' || char === '`') {
			const quoted = readQuoted(source, index);
			if (quoted) {
				noteCode(quoted.text, nextSignificant(source, quoted.end) === ':');
				previous = 'string';
				index = quoted.end;
				continue;
			}
		}
		if (IDENTIFIER_START.test(char)) {
			let end = index + 1;
			while (end < source.length && IDENTIFIER_PART.test(source[end])) end += 1;
			noteCode(source.slice(index, end), nextSignificant(source, end) === ':');
			previous = 'word';
			index = end;
			continue;
		}
		if (char === '[' || char === '{' || char === '(') {
			const kind = char === '[' ? 'array' : char === '{' ? 'object' : 'other';
			containers.push({ kind, codes: new Set() });
		}
		if (char === ']' || char === '}' || char === ')') {
			const closed = containers.pop();
			if (closed && closed.codes.size >= CODES_PER_LIST_LIMIT) offenders.push([...closed.codes]);
		}
		previous = char;
		index += 1;
	}
	return offenders;
}

function isScanned(relativePath) {
	if (!SCANNED_EXTENSIONS.has(path.extname(relativePath))) return false;
	return !SKIPPED_SUFFIXES.some((suffix) => relativePath.endsWith(suffix));
}

function collectFiles(relativeDirectory) {
	if (SKIPPED_DIRECTORIES.has(relativeDirectory)) return [];
	const entries = readdirSync(path.join(webRoot, relativeDirectory), { withFileTypes: true });
	return entries.flatMap((entry) => {
		const relativePath = `${relativeDirectory}/${entry.name}`;
		if (entry.isDirectory()) return collectFiles(relativePath);
		return isScanned(relativePath) ? [relativePath] : [];
	});
}

function offendingFiles() {
	return SCANNED_ROOTS.flatMap(collectFiles)
		.filter((file) => listsWithCodes(readFileSync(path.join(webRoot, file), 'utf8')).length > 0)
		.sort();
}

test('the detector flags arrays and objects that hold three or more covered codes', () => {
	assert.equal(listsWithCodes("const a = ['PHX', 'AUS', 'DFW'];").length, 1);
	assert.equal(listsWithCodes('const a = { PHX: 1, AUS: 2, LAS: 3 };').length, 1);
	assert.equal(listsWithCodes("const a = { 'PHX': 1, 'IND': 2, 'DFW': 3 };").length, 1);
	assert.equal(listsWithCodes("const a = ['PHX', 'AUS', 'DFW', 'IND', 'LAS'];").length, 1);
});

test('the detector ignores short lists, call arguments and code values', () => {
	assert.equal(listsWithCodes("const a = ['PHX', 'AUS'];").length, 0);
	assert.equal(listsWithCodes("pick('PHX', 'AUS', 'DFW');").length, 0);
	assert.equal(
		listsWithCodes("const a = [{ market: 'PHX' }, { market: 'AUS' }, { market: 'DFW' }];").length,
		0
	);
	assert.equal(
		listsWithCodes('const a = [cities.PHX.ink, cities.DFW.ink, cities.AUS.ink];').length,
		0
	);
});

test('no file outside the baseline defines its own list of the covered market codes', () => {
	const allowed = new Set(baseline.files);
	const unexpected = offendingFiles().filter((file) => !allowed.has(file));
	assert.deepEqual(
		unexpected,
		[],
		'Read market codes from src/lib/places/places.js instead of listing them again'
	);
});

test('every baseline file still defines a list, so the baseline can only shrink', () => {
	const offending = new Set(offendingFiles());
	const stale = baseline.files.filter((file) => !offending.has(file));
	assert.deepEqual(stale, [], 'Remove these files from tests/unit/one-market-list-baseline.json');
});

test('the baseline is sorted and has no duplicates', () => {
	assert.deepEqual(baseline.files, [...new Set(baseline.files)].sort());
});

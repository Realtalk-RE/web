#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const libraryRoot = path.resolve(webRoot, '../../../../Libraries/COETMap');
const vendorRoot = path.join(webRoot, 'vendor/coet-map');
const MIRRORED = ['web/package.json', 'web/src', 'shared'];
const check = process.argv.includes('--check');

if (!fs.existsSync(libraryRoot)) {
	console.log(
		'[coet-map] ~/COET/Libraries/COETMap not found; using the committed copy in vendor/.'
	);
	process.exit(0);
}

function filesUnder(root, rel) {
	const full = path.join(root, rel);
	if (!fs.existsSync(full)) return [];
	if (fs.statSync(full).isFile()) return [rel];
	return fs
		.readdirSync(full, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
		.map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)));
}

const wanted = new Set(MIRRORED.flatMap((rel) => filesUnder(libraryRoot, rel)));
const present = new Set(MIRRORED.flatMap((rel) => filesUnder(vendorRoot, rel)));
const drift = [];

for (const rel of [...wanted].sort()) {
	const want = fs.readFileSync(path.join(libraryRoot, rel));
	const dest = path.join(vendorRoot, rel);
	if (fs.existsSync(dest) && fs.readFileSync(dest).equals(want)) continue;
	if (check) {
		drift.push(rel);
		continue;
	}
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	fs.writeFileSync(dest, want);
	console.log(`[coet-map] synced vendor/coet-map/${rel}`);
}

for (const rel of [...present].sort()) {
	if (wanted.has(rel)) continue;
	if (check) {
		drift.push(`${rel} (removed upstream)`);
		continue;
	}
	fs.rmSync(path.join(vendorRoot, rel));
	console.log(`[coet-map] removed vendor/coet-map/${rel}`);
}

if (drift.length) {
	console.error(
		`[coet-map] ${drift.length} file(s) differ from ~/COET/Libraries/COETMap:\n  ${drift.join('\n  ')}\n` +
			'Run `pnpm vendor:sync` and commit the result.'
	);
	process.exit(1);
}

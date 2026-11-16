#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_FILE_TYPES = new Set(['.svelte', '.js', '.svg', '.css', '.json']);

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const designRoot = path.resolve(webRoot, '../../systems/design');
const check = process.argv.includes('--check');

if (!fs.existsSync(designRoot)) {
	console.log('[design] systems/design not found; using the committed copies in src/lib.');
	process.exit(0);
}

function filesUnder(dir) {
	if (!fs.existsSync(dir)) return [];
	return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).flatMap((entry) => {
		if (!entry.isFile()) return [];
		return [path.join(entry.parentPath, entry.name)];
	});
}

const pairs = [];

const tokensDir = path.join(designRoot, 'tokens/sveltekit');
for (const src of filesUnder(tokensDir)) {
	if (src.endsWith('.css'))
		pairs.push([src, path.join(webRoot, 'src/lib/styles', path.basename(src))]);
}

const componentsDir = path.join(designRoot, 'components');
for (const src of filesUnder(componentsDir)) {
	if (!WEB_FILE_TYPES.has(path.extname(src))) continue;
	pairs.push([src, path.join(webRoot, 'src/lib/components', path.relative(componentsDir, src))]);
}

const drift = [];
for (const [src, dest] of pairs.sort(([a], [b]) => a.localeCompare(b))) {
	const want = fs.readFileSync(src);
	const stat = fs.lstatSync(dest, { throwIfNoEntry: false });
	if (stat?.isFile() && fs.readFileSync(dest).equals(want)) continue;

	const rel = path.relative(webRoot, dest);
	if (check) {
		drift.push(rel);
		continue;
	}
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	if (stat) fs.rmSync(dest);
	fs.writeFileSync(dest, want);
	console.log(`[design] synced ${rel}`);
}

const synced = new Set(pairs.map(([, dest]) => dest));
for (const dir of ['src/lib/components', 'src/lib/styles']) {
	for (const entry of fs.readdirSync(path.join(webRoot, dir), {
		recursive: true,
		withFileTypes: true
	})) {
		if (!entry.isSymbolicLink()) continue;
		const link = path.join(entry.parentPath, entry.name);
		if (synced.has(link)) continue;
		const rel = path.relative(webRoot, link);
		if (check) {
			drift.push(`${rel} (stale symlink)`);
			continue;
		}
		fs.rmSync(link);
		console.log(`[design] removed stale symlink ${rel}`);
	}
}

if (drift.length) {
	console.error(
		`[design] ${drift.length} file(s) differ from systems/design:\n  ${drift.join('\n  ')}\n` +
			'Run `pnpm design:sync` and commit the result.'
	);
	process.exit(1);
}

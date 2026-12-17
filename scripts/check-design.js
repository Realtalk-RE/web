#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = path.join(webRoot, 'src');
const baselinePath = path.join(webRoot, 'scripts/design-baseline.json');
const updateBaseline = process.argv.includes('--update');
const showAll = process.argv.includes('--all');

const SPACE_SCALE_PX = new Set([0, 1, 2, 4, 8, 12, 16, 24, 32, 48, 64]);
const RADIUS_ALLOWED = new Set(['0', '50%', '100%', '9999px']);
const LINE_HEIGHTS_ALLOWED = new Set([
	'1',
	'1.125rem',
	'1.375rem',
	'1.75rem',
	'2.5rem',
	'18px',
	'22px',
	'28px',
	'40px'
]);
const WEIGHTS_ALLOWED = new Set(['400', '600', 'inherit', 'normal']);
const LENGTH = /(-?\d*\.?\d+)(px|rem|em)\b/g;

function stripFunctions(value) {
	let out = value;
	let previous;
	do {
		previous = out;
		out = out.replace(/(var|env)\([^()]*\)/g, '');
	} while (out !== previous);
	return out;
}

function toPx(amount, unit) {
	return unit === 'px' ? amount : amount * 16;
}

function hasUnscaledLength(value) {
	const stripped = stripFunctions(value);
	for (const match of stripped.matchAll(LENGTH)) {
		const px = toPx(Number(match[1]), match[2]);
		if (!SPACE_SCALE_PX.has(Math.abs(px))) return true;
	}
	return false;
}

const COLOR_PROPS =
	/^(color|background|background-color|border|border-color|border-top|border-right|border-bottom|border-left|border-top-color|border-right-color|border-bottom-color|border-left-color|outline|outline-color|fill|stroke|caret-color|text-decoration-color|accent-color)$/;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const SPACING_PROPS =
	/^(padding|padding-top|padding-right|padding-bottom|padding-left|padding-inline|padding-block|margin|margin-top|margin-right|margin-bottom|margin-left|margin-inline|margin-block|gap|row-gap|column-gap)$/;
const RADIUS_PROPS = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/;
const MOTION_PROPS =
	/^(transition|transition-duration|transition-delay|transition-timing-function|animation|animation-duration|animation-delay|animation-timing-function)$/;

function violationsFor(property, rawValue) {
	const value = rawValue.replace(/!important/, '').trim();
	const found = [];
	if (COLOR_PROPS.test(property) && COLOR_LITERAL.test(value)) found.push('color');
	if (
		property === 'box-shadow' &&
		!/^(none|inherit|initial|unset)$/.test(value) &&
		(COLOR_LITERAL.test(value) || !value.includes('var('))
	)
		found.push('shadow');
	if (
		property === 'font-size' &&
		!value.includes('var(') &&
		/\d/.test(value) &&
		!/^inherit$/.test(value)
	)
		found.push('font-size');
	if (property === 'font-family' && !/^(var\(|inherit$|inherit)/.test(value))
		found.push('font-family');
	if (property === 'font-weight' && !value.startsWith('var(') && !WEIGHTS_ALLOWED.has(value))
		found.push('font-weight');
	if (property === 'letter-spacing') {
		if (!value.includes('var(') && /\d/.test(value) && !/^0(px|em|rem)?$/.test(value))
			found.push('letter-spacing');
	}
	if (property === 'line-height') {
		if (!value.includes('var(') && /\d/.test(value) && !LINE_HEIGHTS_ALLOWED.has(value))
			found.push('line-height');
	}
	if (SPACING_PROPS.test(property) && hasUnscaledLength(value)) found.push('spacing');
	if (RADIUS_PROPS.test(property)) {
		const parts = value.includes('var(') ? [] : value.split(/\s+/).filter(Boolean);
		if (parts.some((part) => !RADIUS_ALLOWED.has(part) && /\d/.test(part))) found.push('radius');
	}
	if (
		MOTION_PROPS.test(property) &&
		!/delay$/.test(property) &&
		!value.includes('var(--rt-motion')
	) {
		const stripped = stripFunctions(value);
		const firstDuration = stripped.match(/(\d*\.?\d+)(ms|s)\b/);
		const hasDuration = firstDuration && Number(firstDuration[1]) !== 0;
		if (hasDuration || /cubic-bezier\(/.test(stripped)) found.push('motion');
	}
	if (property === 'position' && value === 'fixed') found.push('overlay');
	if (property === 'z-index') {
		if (!value.includes('var(') && !/^(0|-1|auto)$/.test(value)) found.push('z-index');
	}
	return found;
}

function declarationsIn(text, firstLine) {
	const results = [];
	const lines = text.split('\n');
	lines.forEach((line, index) => {
		for (const match of line.matchAll(/(?:^|[;{\s])([a-z-]+)\s*:\s*([^;{}]+)/g)) {
			results.push({ line: firstLine + index, property: match[1], value: match[2] });
		}
	});
	return results;
}

const RAW_ELEMENT = /<(button|input|select|textarea|dialog)\b/g;
const BREAKPOINTS_PX = [768, 1024, 1280];
const MEDIA_WIDTH = /\((?:min|max)-width\s*:\s*(\d*\.?\d+)(px|rem|em)\s*\)/g;
const FRAME_MAX_PX = 640;

function isBreakpoint(amount, unit) {
	const px = toPx(amount, unit);
	return BREAKPOINTS_PX.some((edge) => Math.abs(px - edge) < 1 || Math.abs(px - (edge - 1)) < 0.5);
}

function lineAt(text, index, firstLine) {
	return firstLine + text.slice(0, index).split('\n').length - 1;
}

function scanFile(file) {
	const source = fs.readFileSync(file, 'utf8');
	const hits = [];
	const isComponent = file.includes(`${path.sep}src${path.sep}lib${path.sep}components${path.sep}`);
	const isRoute = /\+(page|layout|error)\.svelte$/.test(file);
	if (!isComponent) {
		const markup = source.replace(/<(style|script)[\s\S]*?<\/\1>/g, (block) =>
			block.replace(/[^\n]/g, ' ')
		);
		for (const match of markup.matchAll(RAW_ELEMENT)) {
			const line = markup.slice(0, match.index).split('\n').length;
			hits.push({ rule: 'raw-element', line, text: `<${match[1]}> instead of a design component` });
		}
	}
	for (const block of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
		const before = source.slice(0, block.index + block[0].indexOf(block[1]));
		const firstLine = before.split('\n').length;
		for (const decl of declarationsIn(block[1], firstLine)) {
			for (const rule of violationsFor(decl.property, decl.value)) {
				hits.push({ rule, line: decl.line, text: `${decl.property}: ${decl.value.trim()}` });
			}
			if (isRoute && decl.property === 'max-width') {
				const wide = [...stripFunctions(decl.value).matchAll(LENGTH)].some(
					(match) => toPx(Number(match[1]), match[2]) > FRAME_MAX_PX
				);
				if (wide)
					hits.push({
						rule: 'page-frame',
						line: decl.line,
						text: `max-width: ${decl.value.trim()}`
					});
			}
		}
		for (const media of block[1].matchAll(/@media[^{]*/g)) {
			for (const width of media[0].matchAll(MEDIA_WIDTH)) {
				if (isBreakpoint(Number(width[1]), width[2])) continue;
				hits.push({
					rule: 'breakpoint',
					line: lineAt(block[1], media.index, firstLine),
					text: media[0].trim()
				});
			}
		}
	}
	for (const attr of source.matchAll(/\sstyle="([^"]*)"/g)) {
		const firstLine = source.slice(0, attr.index).split('\n').length;
		for (const decl of declarationsIn(attr[1].replaceAll(';', ';\n'), firstLine)) {
			for (const rule of violationsFor(decl.property, decl.value)) {
				hits.push({ rule, line: decl.line, text: `${decl.property}: ${decl.value.trim()}` });
			}
		}
	}
	return isComponent ? hits.filter((hit) => hit.rule !== 'overlay') : hits;
}

function svelteFiles(dir) {
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith('.svelte'))
		.map((entry) => path.join(entry.parentPath, entry.name))
		.sort();
}

const current = {};
const hitsByFile = {};
for (const file of svelteFiles(srcRoot)) {
	const hits = scanFile(file);
	if (!hits.length) continue;
	const relative = path.relative(webRoot, file);
	hitsByFile[relative] = hits;
	current[relative] = {};
	for (const hit of hits) current[relative][hit.rule] = (current[relative][hit.rule] ?? 0) + 1;
}

if (updateBaseline) {
	fs.writeFileSync(baselinePath, `${JSON.stringify(current, null, '\t')}\n`);
	const total = Object.values(current).flatMap((rules) => Object.values(rules));
	console.log(
		`[design] baseline written: ${total.reduce((a, b) => a + b, 0)} violations in ${Object.keys(current).length} files.`
	);
	process.exit(0);
}

const baseline = fs.existsSync(baselinePath)
	? JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
	: {};
const failures = [];
let improved = 0;

for (const [file, rules] of Object.entries(current)) {
	for (const [rule, count] of Object.entries(rules)) {
		const allowed = baseline[file]?.[rule] ?? 0;
		if (count > allowed) failures.push({ file, rule, count, allowed });
	}
}
for (const [file, rules] of Object.entries(baseline)) {
	for (const [rule, allowed] of Object.entries(rules)) {
		if ((current[file]?.[rule] ?? 0) < allowed) improved += 1;
	}
}

if (showAll) {
	for (const [file, hits] of Object.entries(hitsByFile)) {
		for (const hit of hits) console.log(`${file}:${hit.line}  [${hit.rule}]  ${hit.text}`);
	}
}

if (failures.length) {
	console.error('[design] hand-rolled values found. Use tokens from systems/design/tokens:\n');
	for (const { file, rule, count, allowed } of failures) {
		console.error(`  ${file}  [${rule}]  ${count} found, ${allowed} allowed`);
		for (const hit of hitsByFile[file].filter((entry) => entry.rule === rule))
			console.error(`    ${file}:${hit.line}  ${hit.text}`);
	}
	console.error(
		'\n[design] fix the values, or run `pnpm design:baseline` only if the owner approved the exception.'
	);
	process.exit(1);
}

const remaining = Object.values(current).flatMap((rules) => Object.values(rules));
console.log(
	`[design] ok. ${remaining.reduce((a, b) => a + b, 0)} legacy violations remain in ${Object.keys(current).length} files.` +
		(improved ? ` ${improved} counts dropped: run pnpm design:baseline to lock them in.` : '')
);

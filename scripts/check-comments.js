#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SLASH = '/';
const LINE_OPEN = SLASH + SLASH;
const BLOCK_OPEN = SLASH + '*';
const BLOCK_CLOSE = '*' + SLASH;
const MARKUP_OPEN = '<!' + '--';
const MARKUP_CLOSE = '--' + '>';
const HASH = '#';

const script = { lineComments: true, regexLiterals: true, quotes: '"\'`' };
const styles = { lineComments: false, regexLiterals: false, quotes: '"\'' };
const hashed = { quotes: '"\'' };

const SCRIPT_TYPES = new Set(['.js', '.cjs', '.mjs', '.ts']);
const MARKUP_TYPES = new Set(['.html', '.svg']);
const HASH_TYPES = new Set(['.py', '.sh', '.yaml', '.yml', '.toml']);
const HASH_NAMES = new Set([
	'Dockerfile',
	'.gitignore',
	'.dockerignore',
	'.prettierignore',
	'.env.example',
	'pre-push'
]);
const LOCKFILES = new Set(['pnpm-lock.yaml']);

const ALLOWED_STARTS = ['svelte-ignore', 'eslint-disable', 'syntax='];
const CHARS_BEFORE_REGEX = '(,=:[!&|?{};+-*%<>~^';

function skipString(source, start, language) {
	const quote = source[start];
	const multiline = quote === '`';
	let i = start + 1;
	while (i < source.length) {
		if (source[i] === '\\') {
			i += 2;
			continue;
		}
		if (multiline && source.startsWith('${', i)) {
			i = skipInterpolation(source, i + 2, language);
			continue;
		}
		if (source[i] === quote) return i + 1;
		if (source[i] === '\n' && !multiline) return i;
		i++;
	}
	return i;
}

function skipInterpolation(source, start, language) {
	let depth = 1;
	let i = start;
	while (i < source.length && depth > 0) {
		if (language.quotes.includes(source[i])) {
			i = skipString(source, i, language);
			continue;
		}
		if (source[i] === '{') depth++;
		if (source[i] === '}') depth--;
		i++;
	}
	return i;
}

function skipRegexLiteral(source, start) {
	let inClass = false;
	let i = start + 1;
	while (i < source.length && source[i] !== '\n') {
		if (source[i] === '\\') {
			i += 2;
			continue;
		}
		if (source[i] === '[') inClass = true;
		if (source[i] === ']') inClass = false;
		if (source[i] === SLASH && !inClass) return i + 1;
		i++;
	}
	return start + 1;
}

function startsRegexLiteral(source, index) {
	const before = source.slice(Math.max(0, index - 200), index).trimEnd();
	if (before === '') return true;
	return CHARS_BEFORE_REGEX.includes(before.at(-1)) || before.endsWith('return');
}

function commentsInCode(source, language) {
	const found = [];
	let i = 0;
	while (i < source.length) {
		if (language.quotes.includes(source[i])) {
			i = skipString(source, i, language);
			continue;
		}
		if (source.startsWith(BLOCK_OPEN, i)) {
			const end = source.indexOf(BLOCK_CLOSE, i + 2);
			const stop = end < 0 ? source.length : end;
			found.push({ index: i, text: source.slice(i + 2, stop) });
			i = stop + 2;
			continue;
		}
		if (language.lineComments && source.startsWith(LINE_OPEN, i)) {
			const end = source.indexOf('\n', i);
			const stop = end < 0 ? source.length : end;
			found.push({ index: i, text: source.slice(i + 2, stop) });
			i = stop;
			continue;
		}
		if (language.regexLiterals && source[i] === SLASH && startsRegexLiteral(source, i)) {
			i = skipRegexLiteral(source, i);
			continue;
		}
		i++;
	}
	return found;
}

function commentsInMarkup(source) {
	const found = [];
	let i = source.indexOf(MARKUP_OPEN);
	while (i >= 0) {
		const end = source.indexOf(MARKUP_CLOSE, i + 4);
		const stop = end < 0 ? source.length : end;
		found.push({ index: i, text: source.slice(i + 4, stop) });
		i = source.indexOf(MARKUP_OPEN, stop);
	}
	return found;
}

function commentsInSvelte(source) {
	const found = [];
	const block = new RegExp('<(script|style)\\b[^>]*>([\\s\\S]*?)</\\1>', 'g');
	let template = source;
	for (const match of source.matchAll(block)) {
		const bodyStart = match.index + match[0].indexOf('>') + 1;
		const language = match[1] === 'style' ? styles : script;
		for (const comment of commentsInCode(match[2], language)) {
			found.push({ index: bodyStart + comment.index, text: comment.text });
		}
		template =
			template.slice(0, match.index) +
			match[0].replace(new RegExp('[^\\n]', 'g'), ' ') +
			template.slice(match.index + match[0].length);
	}
	return found.concat(commentsInMarkup(template));
}

function commentsAfterHash(source) {
	const found = [];
	let lineStart = 0;
	for (const line of source.split('\n')) {
		let i = 0;
		while (i < line.length) {
			if (hashed.quotes.includes(line[i])) {
				i = skipString(line, i, hashed);
				continue;
			}
			const opensComment = line[i] === HASH && (i === 0 || ' \t'.includes(line[i - 1]));
			if (opensComment) {
				found.push({ index: lineStart + i, text: line.slice(i + 1) });
				break;
			}
			i++;
		}
		lineStart += line.length + 1;
	}
	return found;
}

function commentsIn(file, source) {
	const name = path.basename(file);
	const type = path.extname(file);
	if (LOCKFILES.has(name)) return [];
	if (type === '.svelte') return commentsInSvelte(source);
	if (type === '.css') return commentsInCode(source, styles);
	if (SCRIPT_TYPES.has(type)) return commentsInCode(source, script);
	if (MARKUP_TYPES.has(type)) return commentsInMarkup(source);
	if (HASH_TYPES.has(type) || HASH_NAMES.has(name)) return commentsAfterHash(source);
	return [];
}

function isAllowed(comment) {
	if (comment.index === 0 && comment.text.startsWith('!')) return true;
	const text = comment.text.replace(new RegExp('^[\\s*!]+'), '');
	return ALLOWED_STARTS.some((start) => text.startsWith(start));
}

const lineOf = (source, index) => source.slice(0, index).split('\n').length;

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
	cwd: webRoot,
	encoding: 'utf8',
	maxBuffer: 64 * 1024 * 1024
})
	.split('\n')
	.filter(
		(file) => file && fs.statSync(path.join(webRoot, file), { throwIfNoEntry: false })?.isFile()
	);

const failures = [];
let scanned = 0;
for (const file of files) {
	const source = fs.readFileSync(path.join(webRoot, file), 'utf8');
	const comments = commentsIn(file, source);
	scanned++;
	for (const comment of comments) {
		if (isAllowed(comment)) continue;
		const excerpt = comment.text.replace(new RegExp('\\s+', 'g'), ' ').trim().slice(0, 70);
		failures.push(`${file}:${lineOf(source, comment.index)} comment: ${excerpt}`);
	}
}

if (failures.length) {
	console.error(failures.join('\n'));
	console.error(
		`\n[comments] ${failures.length} comment(s). Remove them: name the code so it explains itself and put the why in the commit message.`
	);
	process.exit(1);
}
console.log(`[comments] ok: no comments in ${scanned} tracked files`);

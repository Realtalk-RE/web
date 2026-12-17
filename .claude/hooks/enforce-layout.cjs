#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const designRoot = path.resolve(__dirname, '..', '..', '..', '..', 'systems', 'design');
const webSource = '/apps/web/src/';
const syncedComponents = '/apps/web/src/lib/components/';

function finish(decision, reason) {
	const output = { continue: true };
	if (decision === 'deny') {
		output.hookSpecificOutput = {
			hookEventName: 'PreToolUse',
			permissionDecision: 'deny',
			permissionDecisionReason: reason
		};
	}
	process.stdout.write(JSON.stringify(output));
	process.exit(0);
}

function readInput() {
	try {
		return JSON.parse(fs.readFileSync(0, 'utf8'));
	} catch {
		return finish('allow');
	}
}

const input = readInput();
const toolName = input.tool_name || '';
const toolInput = input.tool_input || {};
const filePath = (toolInput.file_path || '').replace(/\\/g, '/');

if (!['Write', 'Edit', 'MultiEdit'].includes(toolName) || !filePath) finish('allow');
if (!filePath.includes(webSource) || filePath.includes(syncedComponents)) finish('allow');
if (!['.svelte', '.css'].includes(path.extname(filePath).toLowerCase())) finish('allow');
const pageShells = ['PageSheet.svelte', '+layout.svelte'];
if (pageShells.includes(path.basename(filePath))) finish('allow');

function writtenText() {
	if (toolName === 'Write') return toolInput.content || '';
	if (toolName === 'Edit') return toolInput.new_string || '';
	return (toolInput.edits || []).map((edit) => edit.new_string || '').join('\n');
}

const text = writtenText();
if (!text.trim()) finish('allow');

const findings = [];

const horizontalPageSpacing =
	/(?:^|[\s;{"'])(padding-inline(?:-start|-end)?|margin-inline(?:-start|-end)?)\s*:/g;
for (const match of text.matchAll(horizontalPageSpacing)) {
	findings.push(
		`${match[1]} is page spacing. The page owns the gutter; wrap full-bleed rows in .rt-bleed`
	);
}

const spacingDeclaration =
	/(?:^|[\s;{"'])((?:padding|margin)(?:-(?:top|right|bottom|left|block(?:-start|-end)?))?|gap|row-gap|column-gap)\s*:\s*([^;}"']+)/g;
const allowedTokens = /var\(\s*--rt-(?:space-[1-8]|gutter)\s*\)/g;
const negativeValue = /(^|[\s(])-\s*[\d.]|calc\(\s*-/;
const literalValue = /\d*\.?\d+\s*(px|rem|em|vw|vh|%|ch)\b/;

for (const match of text.matchAll(spacingDeclaration)) {
	const property = match[1];
	const value = match[2].trim();
	const withoutTokens = value.replace(allowedTokens, '');
	if (negativeValue.test(value)) {
		findings.push(
			`${property}: ${value} is a negative margin. Use .rt-bleed for edge-to-edge rows`
		);
	} else if (literalValue.test(withoutTokens)) {
		findings.push(
			`${property}: ${value} is a literal. Use var(--rt-space-1) to var(--rt-space-8) or var(--rt-gutter)`
		);
	}
}

const typeDeclaration = /(?:^|[\s;{"'])(font-size|line-height)\s*:\s*([^;}"']+)/g;
const typeToken = /var\(\s*--rt-(?:display|heading|title|body|small|meta)-(?:size|line)\s*\)/;

for (const match of text.matchAll(typeDeclaration)) {
	const property = match[1];
	const value = match[2].trim();
	const isInherited = ['inherit', 'normal', '1'].includes(value);
	if (!isInherited && !typeToken.test(value)) {
		findings.push(
			`${property}: ${value} is a literal. Use the display, heading, title, body, small or meta tokens, e.g. var(--rt-body-size)`
		);
	}
}

function similarDesignComponent(baseName) {
	let names;
	try {
		names = fs.readdirSync(path.join(designRoot, 'components'));
	} catch {
		return null;
	}
	const lower = baseName.toLowerCase();
	return (
		names.find((name) => {
			const other = name.toLowerCase();
			return other.length >= 4 && (lower.includes(other) || other.includes(lower));
		}) || null
	);
}

const createsComponent =
	toolName === 'Write' && path.extname(filePath) === '.svelte' && !fs.existsSync(filePath);
if (createsComponent) {
	const baseName = path.basename(filePath, '.svelte');
	const existing = similarDesignComponent(baseName);
	if (existing) {
		findings.push(
			`${baseName} looks like the design-system component ${existing}. Import systems/design/components/${existing} or extend it there`
		);
	}
}

if (findings.length === 0) finish('allow');

finish(
	'deny',
	`Blocked: ${path.basename(filePath)} breaks the layout rules.\n\n- ${findings.join('\n- ')}\n\nSee systems/design/tokens/layout.md.`
);

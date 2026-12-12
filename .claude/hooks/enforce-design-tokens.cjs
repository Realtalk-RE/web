#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const WEB_SOURCE = '/apps/web/src/';
const STYLED_EXTENSIONS = ['.svelte', '.css'];
const EXEMPT_DIR_SEGMENTS = [
	'/node_modules/',
	'/.svelte-kit/',
	'/build/',
	'/dist/',
	'/.git/',
	'/src/lib/components/',
	'/src/lib/styles/'
];

function readStdin() {
	try {
		return fs.readFileSync(0, 'utf8');
	} catch {
		return '';
	}
}

function allow() {
	process.stdout.write(JSON.stringify({ continue: true }));
	process.exit(0);
}

function deny(reason) {
	process.stdout.write(
		JSON.stringify({
			continue: true,
			hookSpecificOutput: {
				hookEventName: 'PreToolUse',
				permissionDecision: 'deny',
				permissionDecisionReason: reason
			}
		})
	);
	process.exit(0);
}

function resolvedPath(p) {
	try {
		return fs.realpathSync(p);
	} catch {
		try {
			return path.join(fs.realpathSync(path.dirname(p)), path.basename(p));
		} catch {
			return p;
		}
	}
}

let input;
try {
	input = JSON.parse(readStdin());
} catch {
	allow();
}

const toolName = input.tool_name || '';
if (!/^(Write|Edit|MultiEdit)$/.test(toolName)) allow();

const toolInput = input.tool_input || {};
const filePath = toolInput.file_path || '';
if (!filePath) allow();

const ext = path.extname(filePath).toLowerCase();
if (!STYLED_EXTENSIONS.includes(ext)) allow();

const normalized = filePath.replace(/\\/g, '/');
if (EXEMPT_DIR_SEGMENTS.some((segment) => normalized.includes(segment))) allow();

const real = resolvedPath(filePath).replace(/\\/g, '/');
if (real.includes('/systems/design/')) allow();

if (!normalized.includes(WEB_SOURCE)) allow();

function newContent() {
	if (toolName === 'Write') return toolInput.content || '';
	if (toolName === 'Edit') return toolInput.new_string || '';
	if (toolName === 'MultiEdit' && Array.isArray(toolInput.edits)) {
		return toolInput.edits.map((e) => e.new_string || '').join('\n');
	}
	return '';
}
const content = newContent();
if (!content.trim()) allow();

const TOKEN_DOCS =
	'See systems/design/tokens/colors.md, typography.md, shape-elevation.md, and README.md ' +
	'for the token to use instead. Rule 05: no new tokens. If the design system truly lacks ' +
	'what you need, add it to systems/design/ first (see ../../AGENTS.md), do not hand-roll it here.';

const findings = [];

function check(regex, label) {
	const m = content.match(regex);
	if (m) findings.push(`${label} (found: "${m[0].trim().slice(0, 60)}")`);
}

check(
	/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b/,
	'raw hex color literal'
);
check(/\b(rgba?|hsla?)\s*\(/i, 'raw rgb()/hsl() color literal');

const fontDecls = content.match(/font-family\s*:\s*[^;]+;/g) || [];
for (const decl of fontDecls) {
	if (!decl.includes('var(--rt-font-family)')) {
		findings.push(`font-family not using var(--rt-font-family) (found: "${decl.trim()}")`);
	}
}

const shadowDecls = content.match(/box-shadow\s*:\s*[^;]+;/g) || [];
for (const decl of shadowDecls) {
	if (!/var\(--rt-shadow-(lift|raise)\)/.test(decl)) {
		findings.push(
			`box-shadow not using var(--rt-shadow-lift)/var(--rt-shadow-raise) (found: "${decl.trim()}")`
		);
	}
}

const radiusDecls = content.match(/border-radius\s*:\s*[^;]+;/g) || [];
for (const decl of radiusDecls) {
	if (!/var\(--rt-radius-(squircle-24|squircle-40|pill)\)/.test(decl) && !/\b50%/.test(decl)) {
		findings.push(`border-radius not using var(--rt-radius-*) (found: "${decl.trim()}")`);
	}
}

if (findings.length === 0) allow();

deny(
	`Blocked: ${path.basename(filePath)} hand-rolls a design value instead of a systems/design/ ` +
		`token.\n\n- ${findings.join('\n- ')}\n\n${TOKEN_DOCS}`
);

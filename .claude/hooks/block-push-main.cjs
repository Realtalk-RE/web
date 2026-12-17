#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');

const PROTECTED = 'main';
const PUSH = /(^|[\s;&|(])git(\s+-[Cc]\s+\S+|\s+--git-dir=\S+|\s+--work-tree=\S+)*\s+push\b/;
const MAIN_REF = new RegExp(`(^|[\\s:+])(refs/heads/)?${PROTECTED}($|[\\s;&|)])`);
const BULK_FLAGS = /(^|\s)(--all|--mirror)(\s|$)/;

function finish(reason) {
	const output = { continue: true };
	if (reason) {
		output.hookSpecificOutput = {
			hookEventName: 'PreToolUse',
			permissionDecision: 'deny',
			permissionDecisionReason: reason
		};
	}
	process.stdout.write(JSON.stringify(output));
	process.exit(0);
}

function readCommand() {
	try {
		const input = JSON.parse(fs.readFileSync(0, 'utf8'));
		return { command: input.tool_input?.command ?? '', cwd: input.cwd ?? process.cwd() };
	} catch {
		return finish();
	}
}

function currentBranch(cwd) {
	try {
		return execFileSync('git', ['branch', '--show-current'], { cwd, encoding: 'utf8' }).trim();
	} catch {
		return '';
	}
}

function pushSegments(command) {
	return command
		.split(/&&|\|\||;|\n/)
		.map((segment) => segment.trim())
		.filter((segment) => PUSH.test(segment));
}

function targetsMain(segment, cwd) {
	if (BULK_FLAGS.test(segment)) return true;
	if (MAIN_REF.test(segment.replace(PUSH, ' '))) return true;
	const words = segment
		.replace(PUSH, ' ')
		.split(/\s+/)
		.filter((word) => word && !word.startsWith('-'));
	return words.length <= 1 && currentBranch(cwd) === PROTECTED;
}

const { command, cwd } = readCommand();
const blocked = pushSegments(command).some((segment) => targetsMain(segment, cwd));

finish(
	blocked
		? `Blocked: pushing to ${PROTECTED} in apps/web deploys to production. Push your own branch and open a pull request instead.`
		: ''
);

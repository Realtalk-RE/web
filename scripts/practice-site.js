import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync } from 'node:fs';
import { connect } from 'node:net';
import path from 'node:path';

const HUB = path.resolve(import.meta.dirname, '../../..');
const LOG = path.resolve(import.meta.dirname, '../test-results/practice-site.log');
const DATABASE_PORT = 55433;
const CHECK_EVERY_MS = 1000;
const API = {
	name: 'practice API',
	origin: 'http://localhost:8090',
	needs: path.join(HUB, 'apps/server/Cargo.toml'),
	waitMs: 900000,
	command: 'cargo',
	args: ['run', '--manifest-path', 'apps/server/Cargo.toml', '-p', 'rt-dev', '--', 'mock']
};
const WEB = {
	name: 'practice website',
	origin: 'http://localhost:5200',
	needs: path.join(HUB, '.claude/web-mock.vite.config.mjs'),
	waitMs: 120000,
	command: 'pnpm',
	args: [
		'--dir',
		'apps/web',
		'exec',
		'vite',
		'dev',
		'--config',
		'../../.claude/web-mock.vite.config.mjs',
		'--port',
		'5200',
		'--strictPort'
	],
	env: { API_ORIGIN: API.origin, PUBLIC_TESTING: 'on' }
};

export const SITE = WEB.origin;

const answers = (origin) =>
	fetch(origin, { signal: AbortSignal.timeout(30000) }).then(
		() => true,
		() => false
	);

const portIsTaken = (port) =>
	new Promise((resolve) => {
		const socket = connect(port, '127.0.0.1');
		const finish = (taken) => {
			socket.destroy();
			resolve(taken);
		};
		socket.once('connect', () => finish(true));
		socket.once('error', () => finish(false));
	});

function launch({ command, args, env, needs, name }) {
	if (!existsSync(needs)) throw new Error(`The ${name} needs ${needs}. Clone the RealTalk hub.`);
	mkdirSync(path.dirname(LOG), { recursive: true });
	const log = openSync(LOG, 'a');
	const child = spawn(command, args, {
		cwd: HUB,
		env: { ...process.env, ...env },
		detached: true,
		stdio: ['ignore', log, log]
	});
	child.on('error', () => {});
	child.unref();
	process.once('exit', () => {
		try {
			process.kill(-child.pid, 'SIGTERM');
		} catch {
			return;
		}
	});
	return child;
}

async function ensure(service, someoneElseIsStartingIt = false) {
	if (await answers(service.origin)) return;
	console.log(`[pages] Starting the ${service.name}.`);
	const child = someoneElseIsStartingIt ? null : launch(service);
	const deadline = Date.now() + service.waitMs;
	while (Date.now() < deadline) {
		if (await answers(service.origin)) return;
		if (child && (child.exitCode !== null || !child.pid)) break;
		await new Promise((resolve) => setTimeout(resolve, CHECK_EVERY_MS));
	}
	throw new Error(`The ${service.name} did not start. See ${LOG}`);
}

export async function openPracticeSite() {
	for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => process.exit(1));
	await ensure(API, await portIsTaken(DATABASE_PORT));
	await ensure(WEB);
}

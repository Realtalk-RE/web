import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, openSync } from 'node:fs';
import { connect } from 'node:net';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SERVER = path.resolve(ROOT, '../server');
const LOG = path.join(ROOT, 'test-results/practice-site.log');
const DATABASE_PORT = 55433;
const CHECK_EVERY_MS = 1000;
const PRACTICE_KEY = `pk_test_${Buffer.from('practice.clerk.accounts.dev$').toString('base64')}`;
const API = {
	name: 'practice API',
	origin: 'http://localhost:8090',
	needs: path.join(SERVER, 'Cargo.toml'),
	cwd: SERVER,
	waitMs: 900000,
	command: 'cargo',
	args: ['run', '-p', 'rt-dev', '--', 'mock'],
	env: hasAppleContainers()
		? {}
		: { PATH: `${path.join(ROOT, 'scripts/practice-bin')}${path.delimiter}${process.env.PATH}` }
};
const WEB = {
	name: 'practice website',
	origin: 'http://localhost:5200',
	needs: path.join(ROOT, 'vite.config.js'),
	cwd: ROOT,
	waitMs: 120000,
	command: 'pnpm',
	args: ['exec', 'vite', 'dev', '--port', '5200', '--strictPort'],
	env: {
		API_ORIGIN: API.origin,
		PUBLIC_CLERK_PUBLISHABLE_KEY: PRACTICE_KEY,
		CLERK_SECRET_KEY: 'sk_test_practice'
	}
};

function hasAppleContainers() {
	return !spawnSync('container', ['--version']).error;
}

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

function launch({ command, args, env, needs, cwd, name }) {
	if (!existsSync(needs))
		throw new Error(
			`The ${name} needs ${needs}. Clone Realtalk-RE/server next to this repo, as ../server.`
		);
	mkdirSync(path.dirname(LOG), { recursive: true });
	const log = openSync(LOG, 'a');
	const child = spawn(command, args, {
		cwd,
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

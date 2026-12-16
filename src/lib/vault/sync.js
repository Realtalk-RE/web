const SYNCED_KEY = 'rt_vault_synced';

const time = (iso) => Date.parse(iso) || 0;

export function planMerge(local, remote, synced) {
	const mine = new Map(local.map((doc) => [doc.key, doc]));
	const theirs = new Map(remote.map((doc) => [doc.key, doc]));
	const pull = [];
	const push = [];
	const drop = [];
	for (const [key, doc] of theirs) {
		const own = mine.get(key);
		if (!own || time(doc.updated_at) > time(own.updated_at)) pull.push(doc);
		else if (time(own.updated_at) > time(doc.updated_at)) push.push(key);
	}
	for (const key of mine.keys()) {
		if (theirs.has(key)) continue;
		if (synced.has(key)) drop.push(key);
		else push.push(key);
	}
	return { pull, push, drop };
}

export function readSynced() {
	try {
		const keys = JSON.parse(localStorage.getItem(SYNCED_KEY) ?? '[]');
		return new Set(Array.isArray(keys) ? keys : []);
	} catch {
		return new Set();
	}
}

export function writeSynced(keys) {
	try {
		localStorage.setItem(SYNCED_KEY, JSON.stringify([...keys]));
	} catch {
		return;
	}
}

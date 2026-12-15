<script>
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { deleteRemoteDeal, fetchDeals, putDeal } from './api.js';
	import { dropDeal, exportDeal, exportDeals, importDeal, onDealChange } from './deals.js';
	import { planMerge, readSynced, writeSynced } from './sync.js';
	import { syncStatus } from './syncStatus.svelte.js';

	const PUSH_DELAY_MS = 1000;
	const RETRY_DELAY_MS = 30_000;

	const ctx = useClerkContext();
	const signedIn = $derived(ctx.isLoaded && !!ctx.auth.userId);

	$effect(() => {
		syncStatus.account = signedIn;
		if (!signedIn) return;
		return untrack(() => start());
	});

	function start() {
		const pending = new Set();
		let timer = 0;
		let applying = false;
		let active = true;
		let busy = false;

		const apply = (work) => {
			applying = true;
			try {
				work();
			} finally {
				applying = false;
			}
		};

		const schedule = (delay) => {
			clearTimeout(timer);
			timer = setTimeout(flush, delay);
		};

		async function pushOne(key) {
			const doc = exportDeal(key);
			if (!doc) {
				await deleteRemoteDeal(key);
				const synced = readSynced();
				synced.delete(key);
				writeSynced(synced);
				return;
			}
			const result = await putDeal(doc);
			if (result.stale) apply(() => importDeal(result.stale));
			const synced = readSynced();
			synced.add(key);
			writeSynced(synced);
		}

		async function flush() {
			if (!active || busy) return;
			busy = true;
			const keys = [...pending];
			pending.clear();
			let failed = false;
			for (const key of keys) {
				try {
					await pushOne(key);
				} catch {
					pending.add(key);
					failed = true;
				}
			}
			busy = false;
			syncStatus.failed = failed;
			if (failed && active) schedule(RETRY_DELAY_MS);
		}

		async function merge() {
			try {
				const remote = await fetchDeals();
				const plan = planMerge(exportDeals(), remote, readSynced());
				apply(() => {
					plan.pull.forEach(importDeal);
					plan.drop.forEach(dropDeal);
				});
				plan.push.forEach((key) => pending.add(key));
				writeSynced(new Set(remote.map((doc) => doc.key)));
				syncStatus.failed = false;
				if (pending.size) await flush();
			} catch {
				syncStatus.failed = true;
				if (active) setTimeout(merge, RETRY_DELAY_MS);
			}
		}

		const stop = onDealChange((key) => {
			if (applying) return;
			pending.add(key);
			schedule(PUSH_DELAY_MS);
		});
		merge();

		return () => {
			active = false;
			clearTimeout(timer);
			stop();
		};
	}
</script>

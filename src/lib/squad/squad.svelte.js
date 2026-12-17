import { untrack } from 'svelte';
import * as api from './api.js';
import { emptySquad } from './squad.js';

let data = $state(emptySquad());
let me = $state(null);
let status = $state('idle');
let error = $state('');
let busy = $state('');
let sheetOpen = $state(false);

async function run(key, work) {
	busy = key;
	error = '';
	try {
		data = await work();
		return true;
	} catch (err) {
		error = err instanceof Error ? err.message : 'Something went wrong.';
		return false;
	} finally {
		busy = '';
	}
}

export const squad = {
	get sheetOpen() {
		return sheetOpen;
	},
	openSheet() {
		sheetOpen = true;
	},
	closeSheet() {
		sheetOpen = false;
	},
	get members() {
		return data.members;
	},
	get sent() {
		return data.sent;
	},
	get received() {
		return data.received;
	},
	get joined() {
		return data.joined;
	},
	get data() {
		return data;
	},
	get me() {
		return me;
	},
	get status() {
		return status;
	},
	get error() {
		return error;
	},
	get busy() {
		return busy;
	},
	async load(force = false) {
		const current = untrack(() => status);
		if (!force && (current === 'loading' || current === 'loaded')) return;
		status = 'loading';
		error = '';
		try {
			const [next, pro] = await Promise.all([api.loadSquad(), api.loadMe()]);
			data = next;
			me = pro;
			status = 'loaded';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Something went wrong.';
			status = 'failed';
		}
	},
	reset() {
		data = emptySquad();
		me = null;
		status = 'idle';
		error = '';
	},
	invite: (proId) => run(proId, () => api.invite(proId)),
	accept: (id) => run(id, () => api.accept(id)),
	decline: (id) => run(id, () => api.decline(id)),
	remove: (id) => run(id, () => api.removeInvite(id)),
	async saveMe(pro) {
		busy = 'me';
		error = '';
		try {
			me = await api.saveMe(pro);
			return true;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Something went wrong.';
			return false;
		} finally {
			busy = '';
		}
	},
	async removeMe() {
		busy = 'me';
		error = '';
		try {
			me = await api.removeMe();
			data = await api.loadSquad();
			return true;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Something went wrong.';
			return false;
		} finally {
			busy = '';
		}
	}
};

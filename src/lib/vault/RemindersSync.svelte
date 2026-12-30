<script>
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { deleteReminder, fetchReminders, putReminder } from './remindersApi.js';
	import { givesUp } from './reminderSync.js';
	import {
		forgetFinished,
		markRefused,
		markSaved,
		reminders,
		takeRemote
	} from './reminders.svelte.js';

	const PUSH_DELAY_MS = 1000;
	const RETRY_DELAY_MS = 30_000;

	const ctx = useClerkContext();
	const signedIn = $derived(ctx.isLoaded && !!ctx.auth.userId);
	const waiting = $derived(reminders.unsaved.length + reminders.finished.length);

	let merged = $state(false);
	let timer = 0;
	let busy = false;

	function schedule(work, delay) {
		clearTimeout(timer);
		timer = setTimeout(work, delay);
	}

	async function pull() {
		try {
			const { status, reminders: remote } = await fetchReminders();
			if (status === 404 || !signedIn) return;
			if (!remote) throw new Error(`reminders ${status}`);
			takeRemote(remote);
			merged = true;
		} catch {
			if (signedIn) schedule(pull, RETRY_DELAY_MS);
		}
	}

	async function pushOne(work, saved, refused) {
		const status = await work();
		if (status < 300) saved();
		else if (givesUp(status)) refused();
		else throw new Error(`reminders ${status}`);
	}

	async function push() {
		if (busy || !merged) return;
		busy = true;
		let failed = false;
		try {
			for (const id of reminders.finished) {
				const forget = () => forgetFinished(id);
				await pushOne(() => deleteReminder(id), forget, forget);
			}
			for (const reminder of reminders.unsaved) {
				const { id } = reminder;
				await pushOne(
					() => putReminder(reminder),
					() => markSaved(id),
					() => markRefused(id)
				);
			}
		} catch {
			failed = true;
		}
		busy = false;
		if (merged && waiting) schedule(push, failed ? RETRY_DELAY_MS : PUSH_DELAY_MS);
	}

	$effect(() => {
		if (!signedIn) return;
		untrack(pull);
		return () => {
			clearTimeout(timer);
			merged = false;
		};
	});

	$effect(() => {
		if (merged && waiting) schedule(push, PUSH_DELAY_MS);
	});
</script>

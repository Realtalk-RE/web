<script>
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as api from '#lib/forums/api.js';

	let { onupdated, ondeleted } = $props();

	const SIGNED_OUT = 401;
	const NOT_FOUND = 404;
	const SERVER_ERROR = 500;

	const viewport = viewportVariant();

	function failure(err, fallback) {
		if (err.status === SIGNED_OUT) return 'Sign in again to do that.';
		if (err.status === undefined || err.status >= SERVER_ERROR) return fallback;
		return err.message;
	}

	let editTarget = $state(null);
	let draft = $state('');
	let saving = $state(false);
	let editError = $state('');

	let deleteTarget = $state(null);
	let deleteOpen = $state(false);
	let deleteError = $state('');

	export function edit(post) {
		editTarget = post;
		draft = post.body;
		editError = '';
	}

	export function remove(post) {
		deleteTarget = post;
		deleteError = '';
		deleteOpen = true;
	}

	function closeEdit() {
		if (!saving) editTarget = null;
	}

	async function saveEdit() {
		const target = editTarget;
		const body = draft.trim();
		if (!body) {
			editError = 'Write something first.';
			return;
		}
		if ([...body].length > api.POST_BODY_LIMIT) {
			editError = `Keep it to ${api.POST_BODY_LIMIT.toLocaleString('en-US')} characters or fewer.`;
			return;
		}
		if (body === target.body) {
			editTarget = null;
			return;
		}
		saving = true;
		editError = '';
		try {
			const fresh = await api.editPost(target.id, { body, sentiment: target.sentiment });
			editTarget = null;
			onupdated?.(fresh);
		} catch (err) {
			editError = failure(err, 'We couldn’t save that. Try again.');
		} finally {
			saving = false;
		}
	}

	async function confirmDelete() {
		const target = deleteTarget;
		deleteError = '';
		try {
			await api.deletePost(target.id);
		} catch (err) {
			if (err.status !== NOT_FOUND) {
				deleteError = failure(err, 'We couldn’t delete this. Try again.');
				return false;
			}
		}
		ondeleted?.(target);
	}
</script>

<EditSheet
	open={!!editTarget}
	title="Edit {api.postKind(editTarget)}"
	variant={viewport.variant}
	{saving}
	error={editError}
	onclose={closeEdit}
	onsave={saveEdit}
>
	<Input kind="multiline" rows={5} label="Your words" bind:value={draft} />
</EditSheet>

<ConfirmDialog
	bind:open={deleteOpen}
	title="Delete this {api.postKind(deleteTarget)}?"
	message="Replies to it go too. This can’t be undone."
	confirmLabel="Delete"
	pendingLabel="Deleting…"
	error={deleteError}
	onconfirm={confirmDelete}
/>

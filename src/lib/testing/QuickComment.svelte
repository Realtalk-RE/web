<script>
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import NoteTips from './NoteTips.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { NOTE_KINDS, describeSpot, noteKind } from './note.js';
	import { closeComment, loadTesting, openComment, sendNote, testing } from './testing.svelte.js';

	const TYPING = 'input, textarea, select, [contenteditable="true"]';

	let form = $state();
	let kind = $state('broken');
	let message = $state('');
	let fix = $state('');
	let busy = $state(false);
	let error = $state('');

	const about = $derived(testing.comment);

	$effect(() => {
		loadTesting();
	});

	$effect(() => {
		if (!about) return;
		kind = about.kind;
		error = '';
		form?.querySelector('textarea')?.focus();
	});

	function onRightClick(event) {
		if (event.defaultPrevented || event.shiftKey || event.pointerType === 'touch') return;
		if (testing.comment || event.target.closest?.(TYPING)) return;
		event.preventDefault();
		openComment({ page: window.location.pathname, spot: describeSpot(event.target) });
	}

	async function send(event) {
		event.preventDefault();
		if (busy) return;
		busy = true;
		error = '';
		const sent = await sendNote({ kind, message, fix, page: about.page, spot: about.spot });
		busy = false;
		if (sent.error) {
			error = sent.error;
			return;
		}
		if (!sent.ok) return;
		message = fix = '';
		closeComment();
		notify('Got it. Thank you.', { record: false });
	}
</script>

<svelte:window oncontextmenu={onRightClick} />

<Sheet open={!!about} label="Quick comment" onclose={closeComment}>
	<form class="quick-comment" bind:this={form} onsubmit={send}>
		<SectionHead title="Quick comment" level={2} size="title" />
		<p class="quick-comment__about">
			{about?.spot ? `“${about.spot}” on ${about.page}` : about?.page}
		</p>
		<ChoiceList
			label="Kind of comment"
			size="small"
			options={NOTE_KINDS}
			selected={[kind]}
			onpick={(id) => (kind = id)}
		/>
		<Input kind="multiline" rows={3} label={noteKind(kind).ask} bind:value={message} />
		<Input
			kind="multiline"
			rows={2}
			label="How would you fix it? (optional)"
			placeholder="Change X to Y"
			bind:value={fix}
		/>
		<NoteTips {kind} />
		{#if error}<p class="quick-comment__error" role="alert">{error}</p>{/if}
		<div class="quick-comment__actions">
			<Button type="submit" disabled={busy || message.trim().length < 3}
				>{busy ? 'Sending…' : 'Send'}</Button
			>
			<Button variant="outline" onclick={closeComment}>Cancel</Button>
		</div>
		<p class="quick-comment__about">Need the normal menu? Hold Shift and right-click.</p>
	</form>
</Sheet>

<style>
	.quick-comment {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.quick-comment__about,
	.quick-comment__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		overflow-wrap: anywhere;
	}
	.quick-comment__error {
		color: var(--rt-error);
	}
	.quick-comment__actions {
		display: flex;
		gap: var(--rt-space-2);
	}
</style>

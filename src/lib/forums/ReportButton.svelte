<script>
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { signInHref } from '#lib/auth';
	import { featureOn } from '#lib/features.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { REPORT_REASONS, report } from './api.js';

	let {
		kind = 'post',
		id,
		label = 'Report',
		shown = featureOn('reports'),
		submit = report,
		ondone
	} = $props();

	const ctx = useClerkContext();
	const viewport = viewportVariant();
	let open = $state(false);
	let reason = $state('');
	let note = $state('');
	let saving = $state(false);
	let error = $state('');

	function start() {
		if (!ctx.auth?.userId) {
			goto(signInHref());
			return;
		}
		reason = '';
		note = '';
		error = '';
		open = true;
	}

	async function send() {
		if (!reason) {
			error = 'Pick a reason.';
			return;
		}
		saving = true;
		error = '';
		try {
			await submit({ kind, id, reason, note: note.trim() });
			open = false;
			ondone?.('Thanks. A moderator will look at it.');
		} catch (err) {
			error = err?.message ?? 'We couldn’t send that. Try again.';
		} finally {
			saving = false;
		}
	}
</script>

{#if shown}
	<Button variant="link" size="compact" onclick={start}>{label}</Button>

	<EditSheet
		{open}
		title="What’s wrong with it?"
		variant={viewport.variant}
		{saving}
		{error}
		saveLabel="Send report"
		onclose={() => (open = false)}
		onsave={send}
	>
		<div class="report" role="radiogroup" aria-label="Reason">
			{#each REPORT_REASONS as r (r.id)}
				<RadioCard {...r} selected={reason === r.id} onselect={() => (reason = r.id)} />
			{/each}
			<Input kind="multiline" label="Anything else? (optional)" bind:value={note} />
		</div>
	</EditSheet>
{/if}

<style>
	.report {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
</style>

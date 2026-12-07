<script>
	import { goto } from '$app/navigation';
	import { signInHref } from '#lib/auth';
	import { useClerkContext } from 'svelte-clerk';
	import DealVote from '#lib/components/DealVote/DealVote.svelte';
	import { voteOnListing } from '#lib/polls/data.js';

	let { market, listing } = $props();

	const ctx = useClerkContext();
	let pick = $state('');
	let busy = $state(false);
	let error = $state('');

	async function onvote(answer) {
		if (!ctx.auth?.userId) {
			goto(signInHref());
			return;
		}
		if (busy || answer === pick) return;
		busy = true;
		error = '';
		try {
			pick = (await voteOnListing({ market, listing, answer })).pick;
		} catch (err) {
			error = err.message;
		} finally {
			busy = false;
		}
	}
</script>

<DealVote {pick} {busy} {error} {onvote} />

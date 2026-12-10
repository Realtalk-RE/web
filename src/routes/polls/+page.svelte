<script>
	import Seo from '#lib/Seo.svelte';
	/**
	 * Would you buy this? — canvas artboard 11 "Deal poll", as a page. Deals posted by
	 * members; vote Buy, Pass or Counter, then see how everyone voted and why. The fastest way
	 * for someone who's never bought a rental to learn what a good deal looks like. Polls,
	 * votes and reasons come from /api/v1/deal-polls (#lib/polls); voting needs a session.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { signInHref } from '#lib/auth';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import DealPoll from '#lib/components/DealPoll/DealPoll.svelte';
	import { listPolls, vote, saveReason } from '#lib/polls/data.js';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let polls = $state([]);
	let loaded = $state(false);
	let notice = $state('');

	$effect(() => {
		const viewer = signedIn;
		listPolls().then((found) => {
			if (viewer !== signedIn) return;
			polls = found;
			loaded = true;
		});
	});

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	function replace(fresh) {
		polls = polls.map((p) => (p.id === fresh.id ? fresh : p));
	}

	// DealPoll sets `pick` itself; save it, and put the poll back as it was if that fails.
	async function setPick(poll, answer) {
		if (answer === poll.pick) return;
		if (!signedIn) {
			goto(signInHref());
			return;
		}
		const before = poll;
		replace({ ...poll, pick: answer });
		try {
			replace(await vote(poll.id, answer));
		} catch (err) {
			replace(before);
			flash(err.message);
		}
	}

	async function comment(poll, text) {
		try {
			replace(await saveReason(poll.id, text));
		} catch (err) {
			flash(err.message);
		}
	}
</script>

<Seo
	title="Would you buy this?"
	description="Vote Buy, Pass or Counter on real listings and see what other investors think."
/>

<PageSheet
	title="Would you buy this?"
	intro="Real deals from members. Vote first, then see what people who own rentals think."
>
	{#if notice}
		<p class="polls__notice" role="status">{notice}</p>
	{/if}
	<div class="polls">
		{#each polls as poll (poll.id)}
			<DealPoll
				{...poll}
				canChange={!poll.closed}
				bind:pick={() => poll.pick, (answer) => setPick(poll, answer)}
				oncomment={(text) => comment(poll, text)}
			/>
		{/each}
	</div>
	{#if !loaded}
		<div class="polls">
			<Skeleton kind="card" height="14rem" count={1} label="Loading deals" />
			<Skeleton kind="card" height="14rem" count={1} label="Loading deals" />
		</div>
	{:else if !polls.length}
		<EmptyState
			fill
			icon="poll"
			title="No deals up for a vote yet"
			note="Members post real deals here. Check back soon and vote before you see the results."
		/>
	{/if}
</PageSheet>

<style>
	.polls {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 26rem), 1fr));
		gap: var(--rt-space-6);
		align-items: start;
	}
	.polls__notice {
		margin: 0 0 var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

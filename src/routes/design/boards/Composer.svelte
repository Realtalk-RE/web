<script>
	/**
	 * Forums · live interactions — the ThreadComposer sheet (poll, listing, calculation,
	 * "Add to thread"), a PostCard with the like wham and the author's More menu, and a
	 * PostPoll before and after a vote. Local state only; /forums wires the same components
	 * to the server.
	 */
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import CalcBars from '#lib/components/CalcBars/CalcBars.svelte';
	import ThreadComposer from '#lib/components/ThreadComposer/ThreadComposer.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { cashFlow, cashFlowRows, money } from '#lib/components/Calculator/cashFlow.js';

	const person = (handle) => `/design/people/${handle}.svg`;

	let open = $state(false);
	let submitted = $state(null);

	let post = $state({ liked: false, likes: 41, reposted: false, reposts: 6, shares: 3 });
	let poll = $state({
		myVote: '',
		options: [
			{ id: 'yes', label: 'Yes', votes: 61 },
			{ id: 'no', label: 'No', votes: 88 }
		]
	});

	function vote(id) {
		poll.options = poll.options.map((o) => ({
			...o,
			votes: o.votes - (o.id === poll.myVote ? 1 : 0) + (o.id === id ? 1 : 0)
		}));
		poll.myVote = id;
	}

	const calc = cashFlow({
		price: '412500',
		down: '25',
		rate: '6.75',
		rent: '2450',
		tax: '',
		ins: ''
	});
	const listings = [
		{
			id: 'mesa-ranch',
			title: '3/2 ranch in Mesa',
			specs: '3 bd · 2 ba · Mesa',
			price: 412500,
			image: '/design/homes/mesa-ranch.svg'
		},
		{
			id: 'indy-duplex',
			title: 'Side-by-side duplex',
			specs: 'Duplex · Indianapolis',
			price: 238000,
			image: '/design/homes/indy-duplex.svg'
		}
	];
</script>

<section class="board">
	<p class="board__no">N5b · Forums · composer, wham, polls</p>

	<Button variant="primary" onclick={() => (open = true)}>Open “New thread”</Button>
	{#if submitted}<pre class="composer-board__out">{JSON.stringify(submitted, null, 2)}</pre>{/if}

	<div class="composer-board__feed">
		<PostCard
			avatarSrc={person('dana_flips')}
			handle="dana_flips"
			time="2h"
			edited
			cityLabel="PHX"
			sentiment="up"
			sentimentLabel="Bull"
			body="Would you buy at this price? Real numbers below."
			likes={post.likes}
			comments={14}
			reposts={post.reposts}
			shares={post.shares}
			liked={post.liked}
			reposted={post.reposted}
			mine
			onlike={() => {
				post.likes += post.liked ? -1 : 1;
				post.liked = !post.liked;
			}}
			onrepost={() => {
				post.reposts += post.reposted ? -1 : 1;
				post.reposted = !post.reposted;
			}}
			onedit={() => (open = true)}
		>
			{#snippet embed()}
				<PostPoll
					options={poll.options}
					myVote={poll.myVote}
					endsLabel="Ends in 23h"
					onvote={vote}
					onunvote={() => vote('')}
				/>
				<CalcBars
					title="Cash flow · {money(412500)}"
					result="{money(calc.cashFlow)}/mo"
					up={calc.cashFlow >= 0}
					rows={cashFlowRows(calc).map((r) => ({
						label: r.label,
						amount: r.amount,
						display: money(r.amount)
					}))}
					note="25% down · 6.75% · 30-year fixed"
				/>
			{/snippet}
		</PostCard>
	</div>
</section>

<ThreadComposer
	bind:open
	avatarSrc={person('dana_flips')}
	handle="dana_flips"
	{listings}
	onsubmit={(draft) => {
		submitted = draft;
		open = false;
	}}
/>

<style>
	.composer-board__feed {
		width: 38.75rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.composer-board__feed :global(.rt-post-poll) {
		margin-bottom: 0.75rem;
	}
	.composer-board__out {
		max-width: 38.75rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		white-space: pre-wrap;
	}
</style>

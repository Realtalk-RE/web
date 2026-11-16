<script>
	/** Canvas artboard 11 — Polls, city tags, badges. Same content and state as the canvas. */
	import DealPoll from '#lib/components/DealPoll/DealPoll.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import BadgeTile from '#lib/components/Badge/BadgeTile.svelte';
	import BadgeNote from '#lib/components/Badge/BadgeNote.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;
	const markets = ['PHX', 'AUS', 'DFW', 'IND', 'LAS'];

	const poll = {
		avatarSrc: person('dana_flips'),
		handle: 'dana_flips',
		verified: true,
		time: '2h',
		cityLabel: 'PHX',
		prompt: 'Would you buy this? Seller cut $12.5k. It’s −$196/mo after reserves.',
		property: {
			image: '/design/homes/mesa-ranch.svg',
			imageAlt: 'Ranch house in Mesa',
			price: '$412,500',
			was: '$425,000',
			specs: '3 bd · 2 ba · Mesa'
		},
		counts: { buy: 61, pass: 88, counter: 47 },
		daysLeft: 2
	};
	const others = [
		{
			avatarSrc: person('ravi_fourplex'),
			who: 'ravi_fourplex',
			answer: 'pass',
			text: 'Negative cash flow at 6.75%. Worse if rates go up.'
		},
		{
			avatarSrc: person('marcus_brrrr'),
			who: 'marcus_brrrr',
			answer: 'counter',
			text: 'Offer $395k. It sat 34 days.'
		},
		{
			avatarSrc: person('person_5'),
			who: 'lena_landlord',
			answer: 'buy',
			text: 'Fine if you can carry $196 a month for years.'
		}
	];

	let livePick = $state('');
	let liveReasons = $state(others);
	let afterPick = $state('pass');

	const badges = {
		'verified-owner': {
			title: 'Verified owner',
			how: 'Matched to county deed records.',
			body: 'dana_flips owns 6 doors. We matched her name to the deeds on file with Maricopa County.',
			source: 'County deed records · checked Nov 1, 2026'
		},
		'verified-close': {
			title: 'Verified close',
			how: 'Deal matched to the recorded sale.',
			body: 'marcus_brrrr bought this duplex. The price and date match the recorded deed.',
			source: 'Marion County recorder · Nov 3, 2026'
		},
		agent: {
			title: 'Pro disclosure',
			how: 'Required for agents, lenders and wholesalers.',
			body: 'tom_realty is a licensed agent. Pros must show this tag on every post. Paid referrals are not allowed.',
			source: 'State license lookup · AZ SA-6672 (sample)'
		}
	};
	let badge = $state('verified-owner');
</script>

<section class="board">
	<p class="board__no">11 · Polls, city tags, badges</p>

	<h2>Deal poll</h2>
	<div class="polls">
		<div class="poll">
			<span class="note">Before you vote · tap an answer</span>
			<DealPoll
				{...poll}
				bind:pick={livePick}
				reasons={liveReasons}
				oncomment={(text) =>
					(liveReasons = [
						{ avatarSrc: person('person_6'), who: 'You', answer: livePick, text },
						...others
					])}
			/>
		</div>
		<div class="poll">
			<span class="note">After you vote</span>
			<DealPoll
				{...poll}
				bind:pick={afterPick}
				canChange={false}
				reasons={[
					{
						avatarSrc: person('person_6'),
						who: 'You',
						answer: 'pass',
						text: 'Can’t carry $196 a month right now. Maybe at $390k.'
					},
					...others
				]}
			/>
		</div>
	</div>

	<h2>City tags</h2>
	<div class="row">
		{#each markets as code (code)}<Tag kind="city" label={code} href="#{code}" />{/each}
	</div>
	<div class="row">
		{#each markets as code (code)}<Tag
				kind="city"
				size="plain"
				label={code}
				href="#{code}"
			/>{/each}
		<span class="note">32 · in cards and menus · 24 · in post headers</span>
	</div>

	<h2>Badges · earned by proof, never bought</h2>
	<div class="tiles">
		{#each Object.entries(badges) as [kind, b] (kind)}
			<BadgeTile
				{kind}
				title={b.title}
				how={b.how}
				pressed={badge === kind}
				onclick={() => (badge = kind)}
			/>
		{/each}
	</div>
	<div class="proof">
		<div class="people">
			<ActivityRow
				avatarSrc={person('dana_flips')}
				handle="dana_flips"
				verified
				time="2h"
				cityLabel="PHX"
				cityStyle="tinted"
				text="Under contract in Mesa. Real numbers below."
			/>
			<ActivityRow
				avatarSrc={person('marcus_brrrr')}
				handle="marcus_brrrr"
				verified
				time="4h"
				cityLabel="IND"
				cityStyle="tinted"
				text="Second door. Both sides leased."
				closeProof="recorded Nov 3, 2026"
			/>
			<ActivityRow
				avatarSrc={person('ravi_fourplex')}
				handle="tom_realty"
				proLabel="Agent"
				time="6h"
				cityLabel="DFW"
				cityStyle="tinted"
				text="Three new listings under $300k this week."
			/>
		</div>
		<BadgeNote
			title={badges[badge].title}
			body={badges[badge].body}
			source={badges[badge].source}
		/>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no,
	.note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	h2 {
		margin: 3rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.polls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 35rem));
		gap: 4rem;
		align-items: start;
	}
	.poll {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 1rem;
	}
	.proof {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: 1.5rem;
		align-items: start;
	}
	@media (max-width: 52rem) {
		.proof {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.people {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
	}
	.people :global(.rt-activity) {
		padding: 1rem 0;
	}
</style>

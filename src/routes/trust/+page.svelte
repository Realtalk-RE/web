<script>
	/**
	 * How we check — canvas artboard 11 "Badges · earned by proof, never bought". Each badge
	 * (BadgeTile) and the proof behind it (BadgeNote, with its source and date, rule 03), next
	 * to how it looks on real posts (ActivityRow). For a first-time investor this answers the
	 * question that matters most: who here is real, and who is selling something?
	 */
	import PageSheet from '#lib/PageSheet.svelte';
	import BadgeTile from '#lib/components/Badge/BadgeTile.svelte';
	import BadgeNote from '#lib/components/Badge/BadgeNote.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;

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

<svelte:head><title>How we check · RealTalk</title></svelte:head>

<PageSheet
	title="How we check"
	intro="Badges are earned with proof, never bought. Anyone selling something has to say so."
>
	<div class="trust__tiles">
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

	<div class="trust__proof">
		<div class="trust__people">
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

	<section class="trust__rules">
		<h2 class="trust__head">What we don’t allow</h2>
		<ul>
			<li>No paid referrals. Agents can’t buy your contact info.</li>
			<li>No courses, bootcamps or paid mentors sold here.</li>
			<li>No number without a source and a date.</li>
		</ul>
	</section>
</PageSheet>

<style>
	.trust__tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 1rem;
	}
	.trust__proof {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: 1.5rem;
		align-items: start;
	}
	@media (max-width: 52rem) {
		.trust__proof {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.trust__people {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
	}
	.trust__people :global(.rt-activity) {
		padding: 1rem 0;
	}
	.trust__head {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.trust__rules ul {
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>

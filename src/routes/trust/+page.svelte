<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import BadgeTile from '#lib/components/Badge/BadgeTile.svelte';
	import BadgeNote from '#lib/components/Badge/BadgeNote.svelte';

	const badges = {
		'verified-owner': {
			title: 'Verified owner',
			how: 'Required proof: a county deed record in your name.',
			body: 'Means the member owns property.'
		},
		'verified-close': {
			title: 'Verified close',
			how: 'Required proof: the recorded sale, with its price and date.',
			body: 'Means the deal closed at that price on that date.'
		},
		agent: {
			title: 'Pro disclosure',
			how: 'Required for agents, lenders and wholesalers.',
			body: 'Means the member works as an agent, lender or wholesaler. Paid referrals are not allowed.'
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

	<BadgeNote title={badges[badge].title} body={badges[badge].body} />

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
		gap: var(--rt-space-4);
	}
	.trust__head {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.trust__rules ul {
		margin: 0;
		padding-left: var(--rt-space-5);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>

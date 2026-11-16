<script>
	/** Canvas artboard 06 — Forums feed · the social side, under the news masthead. */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import CategoryTabs from '#lib/components/CategoryTabs/CategoryTabs.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;

	let section = $state('forums');
	let category = $state('all');
	let draft = $state('');

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'news', label: 'News' },
		{ id: 'map', label: 'Map' },
		{ id: 'analyze', label: 'Analyze' },
		{ id: 'forums', label: 'Forums' },
		{ id: 'videos', label: 'Videos' },
		{ id: 'podcasts', label: 'Podcasts' }
	];
	const live = {
		host: 'David Greene',
		initials: 'DG',
		avatars: [person('ravi_fourplex'), person('tasha_6doors')],
		count: '+1.2k',
		title: 'Is Phoenix overbuilt?',
		href: '#'
	};
	const tickers = [
		{ name: '30-yr fixed', value: '6.75%', change: '0.06', up: false },
		{ name: 'PHX rent', value: '$2,140', change: '3.1%', up: true },
		{ name: 'Case-Shiller', value: '331.2', change: '0.4%', up: true },
		{ name: 'AUS rent', value: '$2,050', change: '1.2%', up: false },
		{ name: '10-yr Treasury', value: '4.21%', change: '0.02', up: true }
	];
</script>

<section class="board">
	<p class="board__no">06 · Forums feed · the social side, under the news masthead</p>

	<div class="page">
		<Masthead
			{sections}
			active={section}
			market="Phoenix"
			{live}
			{tickers}
			onsection={(id) => (section = id)}
		/>

		<main class="feed">
			<CategoryTabs size="compact" active={category} onchange={(id) => (category = id)} />

			<div class="feed__card">
				<PostComposer
					avatarSrc={person('person_6')}
					bind:value={draft}
					onpost={() => (draft = '')}
				/>

				<PostCard
					avatarSrc={person('dana_flips')}
					handle="dana_flips"
					time="2h"
					cityLabel="PHX"
					sentiment="up"
					sentimentLabel="Bull"
					body="Under contract in Mesa. Seller cut $12.5k. Real numbers below."
					likes={41}
					comments={14}
					reposts={6}
					threadBottom
					divider={false}
				>
					{#snippet embed()}
						<PropertyCard
							image="/design/homes/mesa-ranch.svg"
							imageAlt="Single-story ranch house with a garage and desert plants"
							near="6 min to Loop 202"
							price={412500}
							originalPrice={425000}
							specs="3 bd · 2 ba · Mesa, AZ"
							rent={2450}
							costs={2646}
							cashFlow={-196}
							caption="Costs you about $196 a month after repairs."
							date="Nov 5, 2026"
						/>
					{/snippet}
				</PostCard>
				<PostCard
					avatarSrc={person('ravi_fourplex')}
					handle="ravi_fourplex"
					time="1h"
					body="Respect for posting a negative. Keep a year of that gap in the bank."
					likes={19}
					comments={3}
					reposts={1}
					threadTop
				/>
				<PostCard
					avatarSrc={person('marcus_brrrr')}
					handle="marcus_brrrr"
					time="4h"
					cityLabel="IND"
					sentiment="up"
					sentimentLabel="Bull"
					body="Second door. Both sides leased. Boring on purpose."
					likes={63}
					comments={9}
					reposts={4}
				>
					{#snippet embed()}
						<PropertyCard
							image="/design/homes/indy-duplex.svg"
							imageAlt="Two-story side-by-side duplex with trees"
							near="4 min to I-65"
							price={238000}
							specs="Duplex · Indianapolis, IN"
							rent={2300}
							costs={1808}
							cashFlow={492}
							caption="Puts about $492 a month in your pocket."
							date="Nov 5, 2026"
						/>
					{/snippet}
				</PostCard>
				<PostCard
					avatarSrc={person('tasha_6doors')}
					handle="tasha_6doors"
					time="5h"
					cityLabel="DFW"
					body="$50 an applicant for a screening report that says nothing. What do you use?"
					likes={28}
					comments={31}
					reposts={2}
				/>
				<PostCard
					avatarSrc={person('person_5')}
					handle="lena_landlord"
					time="8h"
					cityLabel="AUS"
					sentiment="down"
					sentimentLabel="Bear"
					body="Third price cut on my street. Holding cash until spring."
					likes={25}
					comments={17}
					reposts={3}
					divider={false}
				/>

				<div class="feed__ad">
					<AdCard
						image="/design/homes/indy-duplex.svg"
						imageAlt="Duplex with trees on both sides"
						sponsor="Lender"
						title="DSCR quotes from three lenders, side by side"
						actionLabel="I’m interested"
					/>
				</div>
			</div>
		</main>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* A full page, framed: the masthead over a 620px feed column. */
	.page {
		overflow: hidden;
		padding-bottom: 4rem;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.feed {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 38.75rem;
		margin: 0 auto;
		padding: 0 1rem;
	}
	.feed :global(.rt-category-tabs) {
		padding-top: 1rem;
	}

	.feed__card {
		overflow: hidden;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	/* The ad lines up with the post text: 24px card padding + 40px avatar + 12px gap. */
	.feed__ad {
		padding: 1.25rem 1.5rem 1.5rem 4.75rem;
	}
	.feed__ad :global(.rt-ad) {
		max-width: 28.25rem;
	}
</style>

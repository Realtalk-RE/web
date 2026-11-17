<script>
	/**
	 * Canvas artboards N1 — News home, and N2 — Menu open (`menuOpen`). Opening a story counts
	 * a read; the fourth read brings up the paywall sheet, as on the canvas.
	 */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import VideoRail from '#lib/components/VideoRail/VideoRail.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { person, sections, live, tickers, menu as newsMenu, paywallLinks } from './news-data.js';

	let { menuOpen = false } = $props();

	// The board starts in the state its artboard shows; after that the menu toggles freely.
	let toggled = $state(null);
	const open = $derived(toggled ?? menuOpen);
	let section = $state('news');
	let filter = $state('all');
	let reads = $state(3);

	function read(e) {
		e.preventDefault();
		reads = Math.min(4, reads + 1);
	}

	const rent = [
		2010, 2018, 2006, 2030, 2041, 2035, 2052, 2049, 2068, 2076, 2071, 2090, 2099, 2093, 2112, 2108,
		2126, 2140
	];
	const videos = [
		{
			image: '/design/homes/mesa-ranch.svg',
			title: 'Running the numbers on a Mesa 3/2',
			duration: '12:48'
		},
		{
			image: '/design/homes/indy-duplex.svg',
			title: 'Inside a Tempe duplex that clears $640 a month',
			duration: '8:12'
		},
		{
			image: '/design/covers/desert-skyline.svg',
			title: 'East valley rent report, November',
			duration: '21:40'
		}
	];
	const latest = [
		['9 min', '30-yr rate dips to 6.75%, its lowest since August'],
		['32 min', 'Dallas price cuts reach 27% of listings'],
		['1 hr', 'Maricopa County tax bills: what changed this year'],
		['2 hr', 'Members vote on a $412k ranch in Mesa'],
		['3 hr', 'Indianapolis rent growth leads the Midwest again']
	].map(([time, headline], i) => ({ id: String(i), time, headline }));
	const filters = [
		{ id: 'all', label: 'All' },
		{ id: 'mine', label: 'Your markets' }
	];
</script>

<section class="board">
	<p class="board__no">{menuOpen ? 'N2 · Menu open' : 'N1 · News home'}</p>

	<div class="page">
		<Masthead
			{sections}
			active={section}
			menuOpen={open}
			market="Phoenix"
			{live}
			{tickers}
			paged
			onsection={(id) => (section = id)}
			onmenu={() => (toggled = !open)}
		>
			{#snippet menu()}
				<NewsMenu {...newsMenu} />
			{/snippet}
		</Masthead>

		<main class="home">
			<div class="home__sheet">
				<div class="home__main">
					<div class="home__top">
						<div class="home__lead">
							<Story
								variant="lead"
								kicker="Market wrap"
								headline="Phoenix rents rise for a fourth month as listings pile up"
								dek="Median rent hit $2,140 in October while price cuts spread across the east valley. Here’s what it means if you’re buying."
								staff
								author="RealTalk"
								time="Nov 10 · 6 min read"
								market="PHX"
								sentiment="up"
								sentimentLabel="3.1%"
								onclick={read}
							>
								{#snippet media()}
									<TrendChart
										title="Phoenix median rent"
										value="$2,140"
										change="$64 · 3.1%"
										points={rent}
										min={1990}
										max={2200}
										yTicks={['$2,200', '$2,100', '$2,000']}
										xTicks={['Nov ’25', 'May', 'Nov']}
										label="Phoenix median rent, last 12 months, up 3.1 percent"
									/>
								{/snippet}
							</Story>
						</div>
						<div class="home__side">
							<Story
								variant="standard"
								image="/design/homes/indy-duplex.svg"
								imageAlt="Side-by-side duplex with trees"
								kicker="Member analysis"
								kickerTone="blue"
								headline="I ran 40 Indianapolis duplexes. Six still cash flow."
								dek="The numbers, the sources, and the three streets where rent still covers the loan."
								avatarSrc={person('marcus_brrrr')}
								author="marcus_brrrr"
								verified
								time="9 min read"
								onclick={read}
							/>
							<Story
								headline="Insurance quotes in Austin jumped again at renewal"
								staff
								author="RealTalk"
								time="3 hr"
								onclick={read}
							/>
							<Story
								headline="Screening for $0: what landlords here actually use"
								avatarSrc={person('tasha_6doors')}
								author="tasha_6doors"
								verified
								time="5 hr"
								onclick={read}
							/>
						</div>
					</div>

					<div class="home__second">
						<img
							class="home__second-image"
							src="/design/covers/desert-skyline.svg"
							alt="Desert skyline at sunset"
						/>
						<Story
							variant="lead"
							kicker="Explainer"
							kickerTone="blue"
							headline="What a 6.75% rate really means for your next duplex"
							staff
							author="RealTalk"
							time="Nov 9 · 8 min read"
							onclick={read}
						/>
						<div class="home__more">
							<Story
								variant="compact"
								headline="How to read a rent roll in 10 minutes"
								staff
								author="RealTalk"
								time="Nov 8"
								divider={false}
								onclick={read}
							/>
							<Story
								variant="compact"
								headline="Wholesaler red flags, from 28 members who got burned"
								avatarSrc={person('ravi_fourplex')}
								author="ravi_fourplex"
								time="Nov 7"
								onclick={read}
							/>
						</div>
					</div>
				</div>

				<aside class="home__aside">
					<div class="home__rail"><VideoRail {videos} /></div>
					<div class="home__rail">
						<LatestList
							items={latest}
							{filters}
							activeFilter={filter}
							onfilter={(id) => (filter = id)}
							onitem={read}
						/>
					</div>
				</aside>
			</div>
		</main>

		{#if reads >= 4}
			<Paywall
				variant="sheet"
				contained
				reason="You’ve read your 4 free articles this month"
				links={paywallLinks}
			/>
		{/if}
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

	/* A full 1440 page, framed. */
	.page {
		position: relative;
		overflow: hidden;
		min-height: 102.5rem;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}

	.home {
		max-width: 80rem;
		margin: 0 auto;
		padding: 0 2rem 3rem;
	}

	/* One sheet under the masthead: main column | 400px rail, Line-edged, open at the top. */
	.home__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 25rem;
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.home__main {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.home__top {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		padding: 2rem 0 2rem 2rem;
	}

	.home__lead {
		padding-right: 1.75rem;
		border-right: 1px solid var(--rt-line);
	}

	.home__side {
		display: flex;
		flex-direction: column;
		padding: 0 1.75rem;
	}
	.home__side :global(.rt-story--standard) {
		padding-bottom: 1.25rem;
	}

	.home__second {
		display: grid;
		grid-template-columns: 15rem minmax(0, 1fr) 16.25rem;
		gap: 1.75rem;
		padding: 2rem;
		border-top: 1px solid var(--rt-line);
	}

	.home__second-image {
		width: 15rem;
		height: 11.25rem;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.home__more {
		display: flex;
		flex-direction: column;
	}
	.home__more :global(.rt-story) {
		padding-top: 0;
	}
	.home__more :global(.rt-story + .rt-story) {
		padding-top: 1rem;
	}

	.home__aside {
		display: flex;
		flex-direction: column;
		border-left: 1px solid var(--rt-line);
	}

	.home__rail {
		padding: 2rem;
	}
	.home__rail + .home__rail {
		border-top: 1px solid var(--rt-line);
	}
</style>

<script>
	/** Canvas artboard N6 — Mobile app · Today, Podcasts, Analyze, Map. Same data as the canvas. */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import PodcastEpisode from '#lib/components/Podcast/PodcastEpisode.svelte';
	import PodcastShow from '#lib/components/Podcast/PodcastShow.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import CalculatorRun from '#lib/components/Calculator/CalculatorRun.svelte';
	import SearchMap from '#lib/components/SearchMap/SearchMap.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;

	const tabs = [
		{ id: 'today', icon: 'home', label: 'Today' },
		{ id: 'podcasts', icon: 'podcasts', label: 'Podcasts' },
		{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
		{ id: 'map', icon: 'pin', label: 'Map' },
		{ id: 'you', icon: 'account', label: 'You' }
	];

	const live = {
		host: 'David Greene',
		initials: 'DG',
		avatars: [person('dana_flips'), person('marcus_brrrr')],
		count: '+1.2k',
		title: 'Is Phoenix overbuilt?',
		href: '#'
	};
	const tickers = [
		{ name: '30-yr', value: '6.75%', change: '0.06', up: false },
		{ name: 'PHX rent', value: '$2,140', change: '3.1%', up: true },
		{ name: 'AUS rent', value: '$2,050', change: '1.2%', up: false },
		{ name: 'IND rent', value: '$1,650', change: '4.0%', up: true }
	];
	const stories = [
		{
			kicker: 'Member analysis',
			headline: 'I ran 40 Indianapolis duplexes. Six still cash flow.',
			author: 'marcus_brrrr',
			time: '9 min'
		},
		{
			kicker: 'Explainer',
			headline: 'What a 6.75% rate really means for your next duplex',
			author: 'RealTalk',
			time: '8 min'
		},
		{
			kicker: 'Insurance',
			headline: 'Austin quotes jumped again at renewal',
			author: 'RealTalk',
			time: '4 min'
		}
	];

	const shows = [
		{
			name: 'The Rent Report',
			note: 'Your markets in 10 minutes, every weekday.',
			tone: 'blue',
			icon: 'growth'
		},
		{
			name: 'First Door',
			note: 'New investors, real first deals, start to close.',
			tone: 'teal',
			icon: 'home'
		},
		{
			name: 'The Gap',
			note: 'Deals that don’t cash flow, and why people buy them.',
			tone: 'orange',
			icon: 'cross'
		},
		{
			name: 'Landlord Hours',
			note: 'Tenants, repairs and the calls nobody wants.',
			tone: 'purple',
			icon: 'clock'
		}
	];

	const calculators = [
		{ name: 'Cash flow', note: 'After every bill', icon: 'calculator' },
		{ name: 'Cap rate', note: 'Before the loan', icon: 'percent' },
		{ name: 'BRRRR', note: 'Cash back after refi', icon: 'refresh' },
		{ name: 'DSCR loan', note: 'Will a lender say yes', icon: 'bank' },
		{ name: 'House hack', note: 'Live in one unit', icon: 'house-split' },
		{ name: 'Flip profit', note: 'After rehab and fees', icon: 'wrench' }
	];
	const runs = [
		{
			image: '/design/homes/mesa-ranch.svg',
			title: '3/2 ranch, Mesa',
			meta: 'Cash flow · 1 estimate · Nov 10',
			cashFlow: -196
		},
		{
			image: '/design/homes/indy-duplex.svg',
			title: 'Duplex, Indianapolis',
			meta: 'Cash flow · Nov 8',
			cashFlow: 492
		}
	];

	let playing = $state(false);
	let address = $state('');
	let area = $state('Mesa, AZ');
</script>

<section class="board">
	<p class="board__no">N6 · Mobile app · Today, Podcasts, Analyze, Map</p>

	<div class="phones">
		<section class="phone phone--bar" aria-label="Today">
			<Masthead variant="mobile" {live} {tickers} />
			<div class="phone__feed">
				<div class="today">
					<span class="today__date">Wednesday, November 11</span>
					<h2 class="display">Today</h2>
				</div>
				<div class="lead">
					<img src="/design/covers/desert-skyline.svg" alt="Desert skyline at sunset" />
					<Story
						kicker="Market wrap"
						kickerTone="blue"
						headline="Phoenix rents rise for a fourth month as listings pile up"
						author="RealTalk"
						time="6 min read"
						divider={false}
					/>
				</div>
				{#each stories as story (story.headline)}
					<Story variant="compact" kickerTone="blue" {...story} />
				{/each}
			</div>
			<div class="phone__nav"><TabBar size="full" {tabs} active="today" /></div>
		</section>

		<section class="phone" aria-label="Podcasts">
			<div class="phone__screen">
				<h2 class="display">Podcasts</h2>
				<PodcastEpisode
					show="The Rent Report"
					summary="Why Phoenix rents keep rising while prices fall, with three landlords who are buying."
					length="38:12"
					date="Nov 10, 2026"
					{playing}
					onplay={() => (playing = !playing)}
				/>
				<h3 class="title">Daily and weekly</h3>
				<div class="shows">
					{#each shows as show (show.name)}
						<PodcastShow {...show} />
					{/each}
				</div>
			</div>
			<div class="phone__nav"><TabBar size="full" {tabs} active="podcasts" /></div>
		</section>

		<section class="phone" aria-label="Analyze">
			<div class="phone__screen phone__screen--tight">
				<h2 class="display">Analyze</h2>
				<Input kind="search" placeholder="Paste an address or listing link" bind:value={address} />
				<div class="calculators">
					{#each calculators as calculator (calculator.name)}
						<CalculatorTile {...calculator} />
					{/each}
				</div>
				<h3 class="title">Recent runs</h3>
				{#each runs as run (run.title)}
					<CalculatorRun {...run} />
				{/each}
			</div>
			<div class="phone__nav"><TabBar size="full" {tabs} active="analyze" /></div>
		</section>

		<section class="phone" aria-label="Map">
			<SearchMap
				bind:searchValue={area}
				placeholder="Search an area"
				pins={[
					{ x: 50, y: 41, callout: '$412k', calloutDirection: 'down' },
					{ x: 22, y: 30 },
					{ x: 76, y: 26 },
					{ x: 30, y: 58 },
					{ x: 78, y: 54 }
				]}
				homesCount={312}
				listings={[
					{ price: 412500, originalPrice: 425000, specs: '3 bd · 2 ba · Mesa', priceCut: true }
				]}
			/>
			<div class="phone__nav"><TabBar size="full" {tabs} active="map" /></div>
		</section>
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

	.phones {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
	}

	/* A 390 × 844 phone screen, as drawn on the canvas. */
	.phone {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	/* Room for the status bar over the app's own top bar. */
	.phone--bar {
		padding-top: 2.75rem;
	}
	.phone__nav {
		position: absolute;
		z-index: 1;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 1.25rem;
	}

	.phone__feed,
	.phone__screen {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		overflow-y: auto;
		scrollbar-width: none;
	}
	.phone__feed {
		gap: 1rem;
		padding: 0.5rem 1.25rem 7.5rem;
	}
	.phone__screen {
		gap: 1.25rem;
		padding: 4.5rem 1.25rem 7.5rem;
	}
	.phone__screen--tight {
		gap: 1.125rem;
	}

	.display {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.title {
		margin: 0.25rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.today {
		display: flex;
		flex-direction: column;
	}
	.today__date {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* The lead's 4:3 cover: Squircle 40 − 8px. */
	.lead {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}
	.lead img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
	}

	.shows {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem 0.875rem;
	}
	.calculators {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.625rem;
	}
</style>

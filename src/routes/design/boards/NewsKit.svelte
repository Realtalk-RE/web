<script>
	/** Canvas artboard N0 — News components · nav bar, stories, bylines. */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import MastheadAccount from '#lib/components/Masthead/MastheadAccount.svelte';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import Kicker from '#lib/components/Kicker/Kicker.svelte';
	import BreakingBanner from '#lib/components/BreakingBanner/BreakingBanner.svelte';
	import LiveRoom from '#lib/components/LiveRoom/LiveRoom.svelte';
	import LiveIndicator from '#lib/components/LiveIndicator/LiveIndicator.svelte';
	import Ticker from '#lib/components/Ticker/Ticker.svelte';
	import Byline from '#lib/components/Byline/Byline.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { person, sections, live, tickers as allTickers, paywallLinks } from './news-data.js';

	let section = $state('news');
	let tab = $state('today');
	let filter = $state('all');

	const tickers = allTickers.slice(0, 5);
	const anatomy = [
		{
			t: 'Masthead · 72',
			d: 'Logo, search (⌘K), Sign in, Subscribe. Subscribe is the only filled blue in the chrome.'
		},
		{
			t: 'Sections · 52',
			d: 'Menu, News, Map, Analyze, Forums, Videos, Podcasts. Active = 2px Ink underline. Market picker on the right.'
		},
		{
			t: 'Markets strip · 60',
			d: 'Live room first, then Your markets and tickers. Every ticker links to its source.'
		}
	];
	const tabs = [
		{ id: 'today', label: 'Home', icon: 'today' },
		{ id: 'podcasts', label: 'Podcasts', icon: 'podcasts' },
		{ id: 'analyze', label: 'Analyze', icon: 'analyze' },
		{ id: 'map', label: 'Map', icon: 'pin' },
		{ id: 'you', label: 'You', icon: 'account' }
	];
	const latest = [
		['9 min', '30-yr rate dips to 6.75%, its lowest since August'],
		['32 min', 'Dallas price cuts reach 27% of listings'],
		['1 hr', 'Maricopa County tax bills: what changed this year'],
		['3 hr', 'Indianapolis rent growth leads the Midwest again']
	].map(([time, headline], i) => ({ id: String(i), time, headline }));
	const filters = [
		{ id: 'all', label: 'All' },
		{ id: 'mine', label: 'Your markets' }
	];
</script>

<section class="board">
	<p class="board__no">N0 · News components · nav bar, stories, bylines</p>

	<div class="sheet">
		<header class="sheet__intro">
			<h1>News components</h1>
			<p>
				Every news screen (N1–N7) is built from these. Same nine colors, one typeface, four sizes.
				Selection is Ink, never blue. Subscribe is the one blue action in the chrome.
			</p>
		</header>

		<section class="part">
			<h2>Nav bar · desktop</h2>
			<div class="frame">
				<Masthead
					{sections}
					active={section}
					market="Phoenix"
					{live}
					{tickers}
					onsection={(id) => (section = id)}
				/>
			</div>
			<div class="grid3">
				{#each anatomy as a (a.t)}
					<div class="note"><b>{a.t}</b><span>{a.d}</span></div>
				{/each}
			</div>
		</section>

		<section class="part">
			<h2>Nav bar · account states</h2>
			<div class="grid3">
				<div class="state">
					<div class="state__bar"><MastheadAccount account="signedOut" /></div>
					<span class="caption">Signed out</span>
				</div>
				<div class="state">
					<div class="state__bar">
						<MastheadAccount account="metered" freeLeft={2} avatar={person('person_6')} />
					</div>
					<span class="caption">Signed in, metered · counts down from 4</span>
				</div>
				<div class="state">
					<div class="state__bar">
						<MastheadAccount account="subscriber" alerts={3} avatar={person('person_6')} />
					</div>
					<span class="caption">Plus subscriber · no Subscribe button</span>
				</div>
			</div>
		</section>

		<section class="part">
			<h2>Nav bar · mobile · as in N6</h2>
			<div class="phones">
				<div class="state">
					<div class="phone">
						<Masthead variant="mobile" {live} tickers={tickers.slice(0, 3)} />
					</div>
					<span class="caption"
						>Menu · centered lockup · Search. No Subscribe in the bar; the live room and tickers
						ride at the top of Today.</span
					>
				</div>
				<div class="state">
					<div class="tabs-frame">
						<TabBar {tabs} active={tab} onchange={(id) => (tab = id)} />
					</div>
					<span class="caption"
						>Tab bar · Home, Podcasts, Analyze, Map, You. Current tab: filled icon with a Blue
						offset, on Wash.</span
					>
				</div>
			</div>
		</section>

		<section class="part">
			<h2>Story units · rule 04, every story looks the same</h2>
			<div class="stories">
				<div class="state">
					<span class="caption">Lead · Display headline</span>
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
					/>
				</div>
				<div class="state">
					<span class="caption">Standard · 16:9 image, Title headline</span>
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
					/>
				</div>
				<div class="state">
					<span class="caption">Latest list · newest in Blue Text</span>
					<LatestList title="" items={latest} />
				</div>
				<div class="state">
					<span class="caption">Headline · no image</span>
					<Story
						headline="Insurance quotes in Austin jumped again at renewal"
						staff
						author="RealTalk"
						time="3 hr"
					/>
				</div>
				<div class="state">
					<span class="caption">Row · thumbnail, Body headline</span>
					<Story
						variant="row"
						image="/design/covers/desert-skyline.svg"
						imageAlt="Desert skyline at sunset"
						kicker="Explainer"
						kickerTone="blue"
						headline="What a 6.75% rate really means for your next duplex"
						author="RealTalk"
						time="Nov 9 · 8 min read"
					/>
				</div>
				<div class="state">
					<span class="caption">Compact · in rails and menus</span>
					<Story
						variant="compact"
						headline="Wholesaler red flags, from 28 members who got burned"
						avatarSrc={person('ravi_fourplex')}
						author="ravi_fourplex"
						time="Nov 7"
					/>
				</div>
			</div>
		</section>

		<section class="part">
			<h2>Kickers, breaking, live, tickers</h2>
			<div class="specimens">
				<span class="caption">Kickers</span>
				<div class="row row--wide">
					<Kicker label="Market wrap" />
					<Kicker label="Member analysis" tone="blue" />
					<Kicker label="Explainer" tone="blue" />
					<Kicker label="Podcast" tone="blue" />
				</div>
				<span class="caption">Breaking · Ink, never red</span>
				<BreakingBanner headline="Fed holds rates; 30-yr fixed slips to 6.75%" />
				<span class="caption">Live · in the bar, in a row</span>
				<div class="row row--live">
					<LiveRoom {...live} />
					<LiveIndicator note="1,284 listening" />
				</div>
				<span class="caption">Tickers · green up, ink down</span>
				<div class="row">
					{#each tickers as t (t.name)}<Ticker {...t} />{/each}
				</div>
			</div>
		</section>

		<section class="part">
			<h2>Bylines and sources · rule 03</h2>
			<div class="grid3">
				<div class="note note--byline">
					<Byline staff author="RealTalk" time="Nov 10 · 6 min read" />
					<span class="caption">Staff · the mark, never an avatar</span>
				</div>
				<div class="note note--byline">
					<Byline avatarSrc={person('tasha_6doors')} author="tasha_6doors" verified time="5 hr" />
					<span class="caption">Member · avatar, handle, badge if earned</span>
				</div>
				<div class="note note--byline">
					<Byline
						sourcesHref="#"
						sources="Zillow Observed Rent Index, Redfin"
						date="data through Oct 31, 2026"
					/>
					<span class="caption">Source line · under every chart and number</span>
				</div>
			</div>
		</section>

		<section class="part">
			<h2>Section heads</h2>
			<div class="grid2">
				<SectionHead title="Today’s videos" level={3} rule href="#" />
				<SectionHead title="Latest" tone="blue" level={3} rule>
					{#snippet action()}
						<SegmentedControl
							options={filters}
							active={filter}
							onchange={(id) => (filter = id)}
							label="Filter"
							size="small"
						/>
					{/snippet}
				</SectionHead>
			</div>
		</section>

		<section class="part">
			<h2>Meter and paywall</h2>
			<Paywall
				reason="You’ve read your 4 free articles this month"
				level={3}
				links={paywallLinks.slice(0, 3)}
			/>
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

	/* The component sheet: 96 × 128 margins, 80px between parts. */
	.sheet {
		display: flex;
		flex-direction: column;
		gap: 5rem;
		padding: 6rem 8rem;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}

	.sheet__intro {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.sheet__intro h1 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.sheet__intro p {
		max-width: 45rem;
		margin: 0;
		color: var(--rt-ink-2);
	}

	.part {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.part h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.caption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.frame {
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	/* On the sheet, the masthead's rows run the frame's full width. */
	.frame :global(.rt-masthead__row) {
		max-width: none;
	}

	.grid3 {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
	}
	.grid2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2.5rem;
	}

	.note {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 1.25rem 1.5rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.note b {
		font-weight: 600;
	}
	.note span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.note--byline {
		gap: 0.75rem;
		padding: 1.5rem;
	}

	.state {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
	}
	.state__bar {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		height: 4.5rem;
		box-sizing: border-box;
		padding: 0 1.25rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.phones {
		display: flex;
		gap: 2rem;
		align-items: flex-start;
	}
	.phones .state {
		width: 24.375rem;
	}
	.phone,
	.tabs-frame {
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen);
	}
	/* The canvas phone starts its bar under a 44px status bar. */
	.phone {
		padding-top: 2.75rem;
		box-shadow: var(--rt-shadow-lift);
	}
	.tabs-frame {
		display: flex;
		align-items: flex-end;
		height: 8.5rem;
		box-sizing: border-box;
		padding: 0 0.75rem 1.25rem;
	}
	.tabs-frame :global(.rt-tab-bar) {
		flex: 1;
	}

	.stories {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.9fr);
		gap: 2.5rem;
		align-items: start;
	}

	.specimens {
		display: grid;
		grid-template-columns: 13.75rem minmax(0, 1fr);
		gap: 1.75rem 1.5rem;
		align-items: center;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.row--wide {
		gap: 1.75rem;
	}
	.row--live {
		gap: 1.5rem;
	}
</style>

<script>
	/** Canvas artboard N3b — Article · replies and related. */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import QuoteCard from '#lib/components/QuoteCard/QuoteCard.svelte';
	import CalcBars from '#lib/components/CalcBars/CalcBars.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import { person, sections, live, tickers, menu as newsMenu } from './news-data.js';

	let section = $state('news');
	let menuOpen = $state(false);
	let tab = $state('top');
	let draft = $state('');
	let mine = $state([]);
	let follow = $state({ dana: false, marcus: true });

	const replies = [
		{
			id: 'dana',
			avatarSrc: person('dana_flips'),
			handle: 'dana_flips',
			verified: true,
			time: '2h',
			body: 'This matches my Mesa leases exactly. Renewals went up $75, nobody left. The price cuts are real too, I got $12.5k off last month.',
			likes: 214,
			comments: 31,
			reposts: 18,
			embed: 'quote'
		},
		{
			id: 'marcus',
			avatarSrc: person('marcus_brrrr'),
			handle: 'marcus_brrrr',
			verified: true,
			time: '1h',
			body: 'Ran a Tempe duplex at today’s prices so you don’t have to. Still cash flows if you shop insurance.',
			likes: 96,
			comments: 12,
			reposts: 9,
			embed: 'calc'
		},
		{
			id: 'tasha',
			avatarSrc: person('tasha_6doors'),
			handle: 'tasha_6doors',
			time: '48m',
			body: 'Careful with the insurance line. My quote was $40 a month higher than the median the article uses.',
			likes: 57,
			comments: 8,
			reposts: 2
		},
		{
			id: 'lena',
			avatarSrc: person('person_5'),
			handle: 'lena_landlord',
			time: '20m',
			body: 'Austin looked like this in 2023 right before rents flattened. Watch the permit numbers, not just the rent.',
			likes: 41,
			comments: 15,
			reposts: 4
		}
	];
	// Top is the canvas order; Latest is newest first. Your own replies always lead.
	const posts = $derived([...mine, ...(tab === 'top' ? replies : replies.slice().reverse())]);

	function post() {
		const text = draft.trim();
		if (!text) return;
		mine = [
			{
				id: `mine-${mine.length}`,
				avatarSrc: person('person_6'),
				handle: 'jasoncoawette',
				time: 'now',
				body: text,
				likes: 0,
				comments: 0,
				reposts: 0
			},
			...mine
		];
		draft = '';
	}

	const embeds = { quote, calc };
	const cashFlow = [
		{ label: 'Rent', amount: 3100 },
		{ label: 'Mortgage', amount: 2210 },
		{ label: 'Tax and insurance', amount: 302 },
		{ label: 'Repairs and vacancy', amount: 465 }
	];
	const today = [
		[
			'Mesa insurance renewals up 18% this year',
			'3h ago · Insurance · 1.2K posts',
			'tasha_6doors',
			'dana_flips'
		],
		[
			'New builds: 4,000 east valley units open by June',
			'6h ago · Supply · 860 posts',
			'marcus_brrrr',
			'person_5'
		],
		[
			'Is 6.75% the bottom for this cycle?',
			'1d ago · Financing · 3.4K posts',
			'ravi_fourplex',
			'person_6'
		]
	];
	const figures = [
		{ label: 'Median rent, 3 bd', value: '$2,140', up: true },
		{ label: 'Listings with a price cut', value: '22%' },
		{ label: 'Insurance renewals', value: '+18%' }
	];
</script>

{#snippet quote()}
	<QuoteCard quote="22% of east valley listings cut their price, the most since 2023." />
{/snippet}

{#snippet calc()}
	<CalcBars
		title="Cash flow · duplex, Tempe"
		result="+$123/mo"
		rows={cashFlow}
		note="Ran Nov 12 · sources attached"
	/>
{/snippet}

<section class="board">
	<p class="board__no">N3b · Article · replies and related</p>

	<div class="page">
		<Masthead
			{sections}
			active={section}
			{menuOpen}
			market="Phoenix"
			{live}
			{tickers}
			paged
			onsection={(id) => (section = id)}
			onmenu={() => (menuOpen = !menuOpen)}
		>
			{#snippet menu()}<NewsMenu {...newsMenu} />{/snippet}
		</Masthead>

		<div class="layout">
			<main class="thread">
				<div class="thread__story">
					<ArticleReader
						variant="thread"
						market="PHX"
						kicker="Markets · Updated 20 minutes ago"
						headline="Phoenix rents rise for a fourth month as listings pile up"
						body={[
							'Median rent for a Phoenix three-bedroom hit $2,140 in October, up $64 from a year ago and the fourth monthly gain in a row. At the same time, 22% of east valley listings cut their price, the most since 2023. Members buying now say the gap is the opening: prices are softening while rents hold. Insurance is the catch. Renewal quotes in Mesa rose 18% this year.'
						]}
						author="RealTalk markets desk"
						meta="Nov 12, 2026 · 6 min read"
						sourcesLabel="9 sources"
						note="Every number links to its source and date. Spot something wrong? Flag it and we’ll fix it in public."
					/>
				</div>

				<div class="thread__tabs">
					<TopicRail
						variant="tabs"
						label="Discussion"
						topics={[
							{ id: 'top', label: 'Top' },
							{ id: 'latest', label: 'Latest' }
						]}
						active={tab}
						onchange={(id) => (tab = id)}
					/>
				</div>

				<PostComposer
					avatarSrc={person('person_6')}
					placeholder="Add your take on this story"
					bind:value={draft}
					onpost={post}
				/>

				{#each posts as p (p.id)}
					<PostCard
						avatarSrc={p.avatarSrc}
						handle={p.handle}
						verified={p.verified}
						time={p.time}
						body={p.body}
						likes={p.likes}
						comments={p.comments}
						reposts={p.reposts}
						embed={embeds[p.embed]}
					/>
				{/each}

				<div class="thread__more">
					<Button variant="tertiary" size="compact">Show more replies</Button>
				</div>
			</main>

			<aside class="rail">
				<RailCard title="People in this story">
					<FollowRow
						staff
						name="RealTalk markets desk"
						handle="@realtalk"
						bio="Rent, price and insurance data for 40 markets, updated weekly."
						following
					/>
					<FollowRow
						name="Dana Morales"
						handle="@dana_flips"
						bio="6 doors in the east valley. Posts every deal with real numbers."
						avatarSrc={person('dana_flips')}
						following={follow.dana}
						onfollow={() => (follow.dana = !follow.dana)}
					/>
					<FollowRow
						name="Marcus Reed"
						handle="@marcus_brrrr"
						bio="BRRRR in Indianapolis and Tempe. Boring on purpose."
						avatarSrc={person('marcus_brrrr')}
						following={follow.marcus}
						onfollow={() => (follow.marcus = !follow.marcus)}
					/>
					<div class="rail__end"></div>
				</RailCard>

				<RailCard title="Today in PHX" href="#">
					{#each today as [headline, meta, a, b], i (headline)}
						<div class="rail__story">
							<Story
								variant="compact"
								{headline}
								time={meta}
								faces={[{ src: person(a) }, { src: person(b) }]}
								divider={i > 0}
							/>
						</div>
					{/each}
				</RailCard>

				<RailCard title="The numbers" padded>
					<FigureList {figures} />
					<a class="rail__link" href="#calculators">Run these in the calculator</a>
				</RailCard>
			</aside>
		</div>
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

	.page {
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22.5rem;
		gap: 2rem;
		align-items: start;
		max-width: 80rem;
		margin: 0 auto;
		padding: 0 2rem 4rem;
	}

	/* The thread: one Line-edged sheet hanging from the masthead. */
	.thread {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.thread__story {
		padding: 0.75rem 2rem 1.75rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.thread__tabs {
		border-bottom: 1px solid var(--rt-line);
	}

	.thread__more {
		display: flex;
		justify-content: center;
		padding: 1rem;
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding-top: 1.5rem;
	}

	.rail__end {
		height: 0.75rem;
	}

	.rail__story {
		padding: 0 1.25rem;
	}

	.rail__link {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.rail__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>

<script>
	import FeedItem from '#lib/components/FeedItem/FeedItem.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import BetterGuestsAd from '#lib/ads/BetterGuestsAd.svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import HomeTools from '#lib/HomeTools.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { chaptersFor, fedWatch, splitStories, SITE_NEWS } from './feedChapters.js';

	const EPISODES_FIRST = 3;
	const POST_PREVIEW_CHARS = 140;
	const STEP = 0.05;
	const PAGE = 0.25;

	let {
		stories = [],
		pending = false,
		error = '',
		onretry,
		episodes = [],
		greenePill = [],
		forumPosts = [],
		rentFigures = [],
		tools
	} = $props();

	const rows = $derived(chaptersFor(stories));
	const fed = fedWatch();
	const fedStories = $derived(
		splitStories(stories)
			.market.filter((s) => s.topicLabel === 'Rates')
			.slice(0, 2)
	);

	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${count(p.comments, 'reply').replace('replys', 'replies')}`;

	function scrollAll(rail) {
		const lanes = () => [...rail.parentElement.querySelectorAll(':scope > .lanes__lane')];
		const room = (lane) => Math.max(0, lane.scrollHeight - lane.clientHeight);
		const moving = () => lanes().filter((lane) => room(lane) > 1);
		const at = () => {
			const list = moving();
			return list.length ? Math.max(...list.map((lane) => lane.scrollTop / room(lane))) : 0;
		};
		const sync = () => {
			const f = at();
			rail.style.setProperty('--lanes-at', String(f));
			rail.setAttribute('aria-valuenow', String(Math.round(f * 100)));
			rail.toggleAttribute('data-idle', moving().length === 0);
		};
		const goTo = (f) => {
			const clamped = Math.min(1, Math.max(0, f));
			for (const lane of moving()) lane.scrollTop = clamped * room(lane);
			sync();
		};
		const fromPointer = (event) => {
			const track = rail.querySelector('.lanes__track').getBoundingClientRect();
			goTo((event.clientY - track.top) / track.height);
		};
		const onWheel = (event) => {
			const list = moving();
			if (!list.length) return;
			const tallest = Math.max(...list.map(room));
			const f = at();
			if ((event.deltaY > 0 && f >= 0.999) || (event.deltaY < 0 && f <= 0.001)) return;
			event.preventDefault();
			goTo(f + event.deltaY / tallest);
		};
		const onDown = (event) => {
			if (event.button !== 0) return;
			rail.setPointerCapture(event.pointerId);
			fromPointer(event);
			const onMove = (e) => fromPointer(e);
			const onUp = () => {
				rail.removeEventListener('pointermove', onMove);
				rail.removeEventListener('pointerup', onUp);
				rail.removeEventListener('pointercancel', onUp);
			};
			rail.addEventListener('pointermove', onMove);
			rail.addEventListener('pointerup', onUp);
			rail.addEventListener('pointercancel', onUp);
		};
		const KEYS = {
			ArrowDown: (f) => f + STEP,
			ArrowUp: (f) => f - STEP,
			PageDown: (f) => f + PAGE,
			PageUp: (f) => f - PAGE,
			Home: () => 0,
			End: () => 1
		};
		const onKey = (event) => {
			const move = KEYS[event.key];
			if (!move) return;
			event.preventDefault();
			goTo(move(at()));
		};
		const observer = new ResizeObserver(sync);
		const watch = () => {
			for (const lane of lanes()) {
				lane.addEventListener('scroll', sync, { passive: true });
				observer.observe(lane);
				if (lane.firstElementChild) observer.observe(lane.firstElementChild);
			}
		};
		watch();
		sync();
		rail.addEventListener('wheel', onWheel, { passive: false });
		rail.addEventListener('pointerdown', onDown);
		rail.addEventListener('keydown', onKey);
		return {
			destroy() {
				observer.disconnect();
				for (const lane of lanes()) lane.removeEventListener('scroll', sync);
				rail.removeEventListener('wheel', onWheel);
				rail.removeEventListener('pointerdown', onDown);
				rail.removeEventListener('keydown', onKey);
			}
		};
	}
</script>

{#snippet storyList(list, sponsored = false)}
	{#each list as story, index (story.id)}
		{#if sponsored && index === 3}<BetterGuestsAd />{/if}
		<FeedItem
			href={story.href}
			headline={story.headline}
			image={story.image}
			imageAlt={story.imageAlt}
			author={story.outlet || story.author}
			subtitle={story.topicLabel}
			time={story.time}
		/>
	{/each}
{/snippet}

{#snippet trendingBlock(id)}
	{#if id === 'episodes' && episodes.length}
		<section class="lanes__block" aria-label="New episodes">
			<SectionHead title="New episodes" level={3} href="/podcasts" />
			{#each episodes.slice(0, EPISODES_FIRST) as episode (episode.id)}
				<VideoCard
					variant="tile"
					image={episode.image}
					title={episode.title}
					duration={episode.duration}
					meta={episode.date ?? ''}
					href={`/podcasts/${episode.id}`}
				/>
			{/each}
		</section>
	{:else if id === 'more-episodes' && episodes.length > EPISODES_FIRST}
		<section class="lanes__block" aria-label="More episodes">
			<SectionHead title="More episodes" level={3} href="/podcasts" />
			{#each episodes.slice(EPISODES_FIRST) as episode (episode.id)}
				<VideoCard
					variant="tile"
					image={episode.image}
					title={episode.title}
					duration={episode.duration}
					meta={episode.date ?? ''}
					href={`/podcasts/${episode.id}`}
				/>
			{/each}
		</section>
	{:else if id === 'greene-pill' && greenePill.length}
		<section class="lanes__block" aria-label="The Greene Pill">
			<SectionHead title="The Greene Pill" level={3} href="/podcasts" />
			{#each greenePill as episode (episode.id)}
				<VideoCard
					variant="tile"
					image={episode.image}
					title={episode.title}
					duration={episode.duration}
					meta={episode.date ?? ''}
					href={`/podcasts/${episode.id}`}
				/>
			{/each}
		</section>
	{:else if id === 'posts' && forumPosts.length}
		<section class="lanes__block" aria-label="Trending in forums">
			<SectionHead title="Trending in forums" level={3} href="/forums" />
			{#each forumPosts as post (post.id)}
				<a class="lanes__post" href={`/forums/${post.id}`}>
					<ActivityRow
						avatarSrc={post.avatarSrc}
						handle={post.handle}
						time={relativeTime(post.createdAt)}
						cityLabel={post.cityLabel}
						text={preview(post.body)}
						meta={postMeta(post)}
					/>
				</a>
			{/each}
		</section>
	{:else if id === 'tools'}
		<section class="lanes__block" aria-label="Tools">
			<SectionHead title="Tools" level={3} href="/analyze" />
			<HomeTools show={tools} />
		</section>
	{/if}
{/snippet}

{#snippet marketBlock(id)}
	{#if id === 'your-market'}
		<div class="lanes__block">
			<YourMarket />
			<CityRent />
		</div>
	{:else if id === 'rents' && rentFigures.length}
		<section class="lanes__block" aria-label="Median rent by market">
			<SectionHead title="Median rent by market" level={3} href="/markets" />
			<FigureList figures={rentFigures} />
		</section>
	{/if}
{/snippet}

{#snippet pause(row)}
	{#if row.id === 'alerts'}
		<div class="lanes__alerts">
			<BreakingBar />
			<RatesBand />
		</div>
	{:else if row.id === 'fed' && fed}
		<section class="lanes__fed" aria-label="Fed watch">
			<SectionHead title="Fed watch" level={2} size="title" />
			<StatStrip
				stats={[
					{ label: 'Next rate decision', value: fed.decision },
					{ label: 'Days away', value: String(fed.days) },
					...(fed.after ? [{ label: 'The one after', value: fed.after }] : [])
				]}
			/>
			{#if fedStories.length}
				<div class="lanes__fed-news">{@render storyList(fedStories)}</div>
			{/if}
			<p class="lanes__fine">
				The Fed meets {fed.meeting} and announces its decision on the second day. Dates from the Federal
				Reserve’s 2027 calendar.
			</p>
			<div>
				<Button variant="outline" size="compact" href="/learn/the-fed">
					How the Fed moves mortgage rates
				</Button>
			</div>
		</section>
	{:else if row.id === 'whats-new'}
		<section class="lanes__new" aria-label="New on RealTalk">
			<SectionHead title="New on RealTalk" level={2} size="title" />
			<ul class="lanes__new-list">
				{#each SITE_NEWS as item (item.title)}
					<li><ListRow title={item.title} sub={item.note} href={item.href} divider={false} /></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

<div class="lanes">
	{#each rows as row (row.id)}
		{#if row.kind === 'lanes'}
			<section class="lanes__row" aria-label={row.first ? 'Feed' : 'More of the feed'}>
				<div
					class="lanes__rail"
					role="scrollbar"
					aria-label="Scroll all three columns"
					aria-orientation="vertical"
					aria-controls="{row.id}-news {row.id}-market {row.id}-trending"
					data-idle
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow="0"
					tabindex="0"
					use:scrollAll
				>
					<Icon name="layers" size={16} />
					<span class="lanes__track"><span class="lanes__thumb"></span></span>
				</div>
				<div class="lanes__lane lanes__lane--news" id="{row.id}-news">
					<div class="lanes__stack">
						{#if row.first}<SectionHead title="News" level={2} size="title" />{/if}
						{#if row.news.length}
							{@render storyList(row.news, row.first)}
						{:else if row.first && error}
							<NewsPlaceholder
								label="Stories didn’t load"
								note="Check your connection and try again."
							>
								{#snippet action()}
									<Button variant="outline" size="compact" onclick={onretry}>Try again</Button>
								{/snippet}
							</NewsPlaceholder>
						{:else if row.first && pending}
							<NewsPlaceholder kind="standard" />
						{/if}
					</div>
				</div>
				<div class="lanes__lane lanes__lane--market" id="{row.id}-market">
					<div class="lanes__stack">
						{#if row.first}<SectionHead title="Market" level={2} size="title" />{/if}
						{#each row.market.blocks as id (id)}{@render marketBlock(id)}{/each}
						{@render storyList(row.market.stories)}
					</div>
				</div>
				<div class="lanes__lane lanes__lane--trending" id="{row.id}-trending">
					<div class="lanes__stack">
						{#if row.first}<SectionHead title="Trending" level={2} size="title" />{/if}
						{#each row.trending as id (id)}{@render trendingBlock(id)}{/each}
					</div>
				</div>
			</section>
		{:else}
			<div class="lanes__pause lanes__pause--{row.span}">
				<div class="lanes__pause-body">{@render pause(row)}</div>
				{#if row.span === 2}
					<div class="lanes__side">
						{#each row.side as id (id)}{@render trendingBlock(id)}{/each}
					</div>
				{/if}
			</div>
		{/if}
	{/each}
</div>

<style>
	.lanes {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-top: 1px solid var(--rt-line);
	}
	.lanes__row {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.lanes__rail {
		display: none;
	}
	.lanes__lane {
		min-width: 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.lanes__lane:not(:has(.lanes__stack > *)) {
		display: none;
	}
	.lanes__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-space-5) var(--rt-gutter);
	}
	.lanes__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.lanes__post {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.lanes__pause {
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--rt-wash);
		border-bottom: 1px solid var(--rt-line);
	}
	.lanes__pause:not(:has(.lanes__pause-body > *)),
	.lanes__pause:has(.lanes__alerts):not(:has(.lanes__alerts > *)) {
		display: none;
	}
	.lanes__pause-body {
		min-width: 0;
		padding: var(--rt-space-6) var(--rt-gutter);
	}
	.lanes__side {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-space-5) var(--rt-gutter);
		background: var(--rt-paper);
	}
	.lanes__side:not(:has(*)) {
		display: none;
	}
	.lanes__alerts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.lanes__alerts:not(:has(*)) {
		display: none;
	}
	.lanes__fed,
	.lanes__new {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.lanes__fed-news {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.lanes__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.lanes__new-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 1024px) {
		.lanes__row {
			display: grid;
			grid-template-columns: var(--rt-space-6) repeat(3, minmax(0, 1fr));
			border-bottom: 1px solid var(--rt-line);
		}
		.lanes__rail {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--rt-space-2);
			padding: var(--rt-space-4) 0;
			color: var(--rt-ink-2);
			cursor: ns-resize;
			touch-action: none;
			user-select: none;
		}
		.lanes__rail[data-idle] {
			opacity: var(--rt-disabled-opacity);
			cursor: default;
		}
		.lanes__rail:focus-visible {
			outline: var(--rt-focus-ring);
			outline-offset: var(--rt-focus-offset);
		}
		.lanes__track {
			position: relative;
			flex: 1 1 auto;
			width: var(--rt-space-1);
			border-radius: var(--rt-radius-pill);
			background: var(--rt-line);
		}
		.lanes__thumb {
			position: absolute;
			left: 0;
			right: 0;
			height: var(--rt-space-8);
			top: calc(var(--lanes-at, 0) * (100% - var(--rt-space-8)));
			border-radius: var(--rt-radius-pill);
			background: var(--rt-ink-2);
		}
		.lanes__lane {
			display: block;
			max-height: calc(100dvh - var(--rt-space-8) * 2);
			overflow-y: auto;
			overscroll-behavior-y: auto;
			border-bottom: none;
			border-left: 1px solid var(--rt-line);
		}
		.lanes__lane:not(:has(.lanes__stack > *)) {
			display: block;
		}
		.lanes__pause {
			display: grid;
			grid-template-columns: var(--rt-space-6) repeat(3, minmax(0, 1fr));
		}
		.lanes__pause--3 .lanes__pause-body {
			grid-column: 2 / -1;
		}
		.lanes__pause--2 .lanes__pause-body {
			grid-column: 2 / span 2;
		}
		.lanes__side {
			border-left: 1px solid var(--rt-line);
		}
	}
</style>

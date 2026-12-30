<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import BeforeAfter from '#lib/components/BeforeAfter/BeforeAfter.svelte';
	import FedWatch from '#lib/components/FedWatch/FedWatch.svelte';
	import TextletterBreak from './TextletterBreak.svelte';
	import CompareCard from './CompareCard.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import PromoTile from './PromoTile.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { COMPANY_NOTE } from '#lib/companies.js';
	import { ROLES } from '#lib/member.js';
	import BookShelf from '#lib/components/BookShelf/BookShelf.svelte';
	import { BOOKS } from '#lib/podcasts/media.js';
	import { FED_SCHEDULE_SOURCE } from '#lib/news/fed.js';
	import { countdown } from './feedCards.js';

	let { item } = $props();

	const d = $derived(item.data);
	const roleTitle = (id) => ROLES.find((role) => role.id === id)?.title ?? id;
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const count = (n, one, many) => `${(n ?? 0).toLocaleString('en-US')} ${n === 1 ? one : many}`;
	const dateLabel = (at) =>
		new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

	let picked = $state('');

	const pagesFor = async (book) => (await import('#lib/podcasts/bookPages.js')).bookPages(book.id);
</script>

{#if item.kind === 'trending'}
	<article class="fc fc--lead" aria-label="Trending now">
		<SectionHead title="Trending now" level={3} size="title" />
		<h3 class="fc__title">{d.headline}</h3>
		<dl class="fc__explain">
			{#if d.happening}<div>
					<dt>What’s happening</dt>
					<dd>{d.happening}</dd>
				</div>{/if}
			{#if d.why}<div>
					<dt>Why it matters</dt>
					<dd>{d.why}</dd>
				</div>{/if}
			{#if d.todo}<div>
					<dt>What to do</dt>
					<dd>{d.todo}</dd>
				</div>{/if}
		</dl>
		<div class="fc__actions">
			{#if d.tool}<Button variant="outline" size="compact" href={d.tool.href}>{d.tool.label}</Button
				>{/if}
			<Button variant="link" size="small" href={d.discussHref}>Discuss it in the forums</Button>
		</div>
		{#if d.also.length}
			<ul class="fc__list">
				{#each d.also as a (a.href)}
					<li><ListRow title={a.headline} href={a.href} compact divider={false} /></li>
				{/each}
			</ul>
		{/if}
		{#if d.sources}<p class="fc__meta">Sources · {d.sources}</p>{/if}
	</article>
{:else if item.kind === 'calendar'}
	<section class="fc" aria-label="Market update">
		<SectionHead title="Market update" level={3} size="title" />
		<h3 class="fc__title">Reports that could move the market</h3>
		<ul class="fc__strips">
			{#each d.events as e (e.id)}
				<li class="fc__strip" class:fc__strip--high={e.impact === 'high'}>
					<div class="fc__row">
						{#if e.impact === 'high'}<Tag kind="accent" label="High impact" />{/if}
						<Tag label={countdown(e.date)} />
						<span class="fc__meta">{e.name} · {dateLabel(Date.parse(e.date))}</span>
					</div>
					<b
						>{#if e.href}<a href={e.href}>{e.question}</a>{:else}{e.question}{/if}</b
					>
					{#if e.why}<span class="fc__meta">{e.why}</span>{/if}
				</li>
			{/each}
		</ul>
	</section>
{:else if item.kind === 'bts'}
	<article class="fc" aria-label="Behind the Shine">
		<SectionHead title="Behind the Shine" level={3} size="title" />
		{#if d.image}<img class="fc__image" src={d.image} alt="Behind the Shine" />{/if}
		<h3 class="fc__title">{d.number ? `Issue ${d.number}` : 'This week’s issue'}</h3>
		<p class="fc__meta">{dateLabel(Date.parse(d.sentAt))}</p>
		{#if d.bullets.length}
			<ul class="fc__bullets">
				{#each d.bullets as b, i (i)}<li>{b}</li>{/each}
			</ul>
		{/if}
		<div class="fc__actions">
			<Button variant="outline" size="compact" href={d.url}>Read the issue</Button>
		</div>
	</article>
{:else if item.kind === 'markets'}
	<section class="fc" aria-label="Hot markets">
		<SectionHead title="Hot markets" level={3} size="title" href="/markets" />
		<ul class="fc__list">
			{#each d.markets as m (m.code)}
				<li>
					<ListRow
						title={m.name}
						sub={m.median_price ? `Typical home ${money(m.median_price)}` : ''}
						amount={m.median_rent ? `${money(m.median_rent)}/mo` : ''}
						amountSub={`Rent ${m.rent_growth_1y >= 0 ? 'up' : 'down'} ${Math.abs(m.rent_growth_1y).toFixed(1)}% in a year`}
						amountTone={m.rent_growth_1y >= 0 ? 'up' : 'quiet'}
						href={`/markets/${m.code.toLowerCase()}`}
					/>
				</li>
			{/each}
		</ul>
		{#if d.mine}<p class="fc__meta">Your cities first.</p>{/if}
	</section>
{:else if item.kind === 'compare'}
	<CompareCard data={d} />
{:else if item.kind === 'chart'}
	<section class="fc" aria-label={d.title}>
		<SectionHead title={d.title} level={3} size="title" href={d.href} />
		<TrendChart
			title="Past two years"
			value={d.chart.value}
			change={d.chart.change}
			period={d.chart.period}
			up={d.chart.up}
			points={d.chart.points}
			xTicks={d.chart.xTicks}
			tips={d.chart.tips}
			label={d.chart.label}
		/>
		<SourceLine sources={[d.chart.source]} asOf={d.chart.asOf} />
	</section>
{:else if item.kind === 'fed'}
	<div class="fed">
		<FedWatch
			rate={d.rate}
			decision={d.decision}
			days={d.days}
			calendarHref={FED_SCHEDULE_SOURCE}
			learnHref="/learn/the-fed"
		/>
		<a class="fed__open" href="/macro" aria-label="Fed Watch: open Macro"></a>
	</div>
{:else if item.kind === 'promo'}
	<PromoTile tile={d} />
{:else if item.kind === 'textletter'}
	<TextletterBreak />
{:else if item.kind === 'rates'}
	<div class="fc"><RatesBand /></div>
{:else if item.kind === 'win'}
	<div class="fc">
		<SectionHead
			title={d.strategy ? `Member win · ${d.strategy}` : 'Member win'}
			level={3}
			size="title"
		/>
		<StoryRow
			href={d.handle ? `/profile/${encodeURIComponent(d.handle)}` : (d.learn?.href ?? '/forums')}
			title={d.sentence}
			meta={[d.firstName, d.city].filter(Boolean).join(' · ')}
			image={d.image}
			imageAlt="{d.firstName}’s property"
		/>
		<div class="fc__actions">
			{#if d.handle}<Button
					variant="outline"
					size="compact"
					href="/profile/{encodeURIComponent(d.handle)}">Meet {d.firstName}</Button
				>{/if}
			{#if d.learn}<Button variant="link" size="small" href={d.learn.href}>{d.learn.label}</Button
				>{/if}
		</div>
	</div>
{:else if item.kind === 'books'}
	<section class="fc" aria-label="David’s books">
		<SectionHead title="David’s books" level={3} size="title" href="/learn/books" />
		<div class="fc__shelf">
			<BookShelf books={BOOKS} start={d.start} label="David Greene’s books" {pagesFor}>
				{#snippet details(book, look)}
					<p class="fc__fact">{book.note}</p>
					<div class="fc__actions">
						<Button variant="outline" size="compact" onclick={look}>Open the book</Button>
						<Button variant="outline" size="compact" href={book.href}>Read the summary</Button>
					</div>
				{/snippet}
			</BookShelf>
		</div>
	</section>
{:else if item.kind === 'fact'}
	<aside class="fc" aria-label="Did you know?">
		<SectionHead title="Did you know?" level={3} size="title" />
		<p class="fc__fact">{d.text}</p>
		{#if d.source}<p class="fc__meta">
				Source · {d.source}{d.asOf ? ` · as of ${d.asOf}` : ''}
			</p>{/if}
	</aside>
{:else if item.kind === 'concept'}
	<section class="fc" aria-label="From the bookshelf">
		<SectionHead title="From the bookshelf" level={3} size="title" />
		<h3 class="fc__title">{d.title}</h3>
		<p class="fc__fact">{d.text}</p>
		<p class="fc__meta">Idea from <cite>{d.book}</cite> by {d.author}</p>
		{#if d.link}
			<div class="fc__actions">
				<Button variant="outline" size="compact" href={d.link.href}>{d.link.label}</Button>
			</div>
		{/if}
	</section>
{:else if item.kind === 'property'}
	<div class="fc">
		<SectionHead title={d.label} level={3} size="title" />
		<StoryRow
			href={d.url}
			title={[d.name, d.town].filter(Boolean).join(' · ')}
			dek={d.special || (d.facts ?? []).join(' · ')}
			meta={COMPANY_NOTE}
			image={d.image}
			imageAlt={d.name}
		/>
	</div>
{:else if item.kind === 'makeover'}
	<section class="fc" aria-label="Before and after">
		<SectionHead title="Before and after" level={3} size="title" />
		<BeforeAfter
			before={d.before}
			after={d.after}
			ratio={d.ratio}
			beforeAlt="The house before the work"
			afterAlt="The house after the work"
		/>
		<h3 class="fc__title">
			{#if d.href}<a href={d.href}>{d.title}</a>{:else}{d.title}{/if}
		</h3>
		{#if d.meta}<p class="fc__meta">{d.meta}</p>{/if}
	</section>
{:else if item.kind === 'deal'}
	<div class="fc">
		<SectionHead title="Deal of the Week" level={3} size="title" />
		<StoryRow
			href={d.href}
			title={`${d.city}${d.price ? `: ${money(d.price)} asking` : ''}${d.rent ? `, rents for ${money(d.rent)}/mo` : ''}`}
			dek={d.details}
			meta={`${count(d.analyses, 'analysis', 'analyses')} so far`}
		/>
		<div class="fc__actions">
			<Button
				variant="outline"
				size="compact"
				href={`/analyze/cash-flow?${new URLSearchParams({ ...(d.price ? { price: String(d.price) } : {}), ...(d.rent ? { rent: String(d.rent) } : {}) })}`}
				>Analyze it</Button
			>
			<Button variant="link" size="small" href={d.href}>See analyses and vote</Button>
		</div>
	</div>
{:else if item.kind === 'members'}
	<section class="fc" aria-label="New members">
		<SectionHead title="Say hi to new members" level={3} size="title" href="/members" />
		{#each d.members as m (m.handle)}
			<FollowRow
				name={m.displayName || m.handle}
				handle={`@${m.handle}`}
				bio={[roleTitle(m.role), m.location].filter(Boolean).join(' · ')}
				avatarSrc={m.avatarSrc}
				href={`/profile/${encodeURIComponent(m.handle)}`}
				followable={false}
			/>
		{/each}
	</section>
{:else if item.kind === 'quiz'}
	<section class="fc" aria-label="Quick quiz">
		<SectionHead title="Quick quiz" level={3} size="title" />
		<h3 class="fc__title">{d.question}</h3>
		<div class="fc__actions">
			{#each d.options as o (o.id)}
				<Button
					variant={picked === o.id ? 'secondary' : 'outline'}
					size="compact"
					disabled={!!picked}
					onclick={() => (picked = o.id)}>{o.label}</Button
				>
			{/each}
		</div>
		<p class="fc__meta" aria-live="polite">
			{#if picked}
				<b>{picked === d.answer ? 'Right!' : 'Not quite.'}</b>
				{#if picked !== d.answer}The answer is {d.options.find((o) => o.id === d.answer)
						?.label}.{/if}
				{d.explanation}
			{/if}
		</p>
	</section>
{:else if item.kind === 'x'}
	<div class="fc">
		<SectionHead title="David on X" level={3} size="title" />
		<ActivityRow
			handle="davidgreene24"
			time={d.createdAt ? relativeTime(d.createdAt) : ''}
			text={d.text}
			meta="{count(d.replies, 'reply', 'replies')} · {count(d.reposts, 'share', 'shares')} · {count(
				d.likes,
				'like',
				'likes'
			)}"
		/>
		{#if d.image}
			<img class="fc__x-image" src={d.image} alt="" loading="lazy" referrerpolicy="no-referrer" />
		{/if}
		<div class="fc__actions">
			<Button variant="link" size="small" href={d.url} target="_blank" rel="noopener"
				>View on X</Button
			>
		</div>
	</div>
{:else if item.kind === 'creator'}
	<section class="fc" aria-label="Creators we follow">
		<SectionHead title="Creators we follow" level={3} size="title" />
		{#if d.platform === 'youtube' && d.image}
			<VideoCard
				variant="tile"
				image={d.image}
				title={d.title}
				meta={[d.creator, relativeTime(d.createdAt)].join(' · ')}
				href={d.url}
				external
			/>
		{:else}
			<ActivityRow handle={d.creator} time={relativeTime(d.createdAt)} text={d.title} />
			{#if d.image}
				<img class="fc__x-image" src={d.image} alt="" loading="lazy" referrerpolicy="no-referrer" />
			{/if}
		{/if}
		<div class="fc__actions">
			<Button variant="link" size="small" href={d.url} target="_blank" rel="noopener noreferrer"
				>{d.action}</Button
			>
		</div>
	</section>
{:else if item.kind === 'shorts'}
	<section class="fc" aria-label="Real Talk Shorts">
		<SectionHead title="Real Talk Shorts" level={3} size="title" href="/videos" />
		<div class="fc__shorts">
			{#each d.shorts as s (s.id)}
				<VideoCard
					variant="tile"
					image={s.image}
					title={s.title}
					duration={s.duration}
					href={s.href}
				/>
			{/each}
		</div>
	</section>
{:else if item.kind === 'live'}
	<section class="fc" aria-label="Upcoming live events">
		<SectionHead title="Upcoming live events" level={3} size="title" />
		<ul class="fc__list">
			{#each d.rows as r (r.id)}
				<li><ListRow title={r.headline} sub={r.time} href={r.href} compact divider={false} /></li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.fc__shelf :global(.rt-book-shelf) {
		--rt-book-shelf-h: min(18rem, 72cqw);
		--rt-book-spine-author: none;
		--rt-book-spine-size: var(--rt-meta-size);
	}
	.fc__shelf :global(.rt-book-shelf__title) {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.fed {
		position: relative;
		isolation: isolate;
	}
	.fed__open {
		position: absolute;
		inset: 0;
		border-radius: var(--rt-radius-card);
	}
	.fed__open:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.fed :global(.rt-feed-banner) {
		position: relative;
		z-index: calc(var(--rt-z-raised) + 1);
		pointer-events: none;
	}
	.fed :global(.rt-feed-banner__actions > *) {
		pointer-events: auto;
	}
	.fc {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.fc__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.fc__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.fc__fact {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.fc__explain {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
	}
	.fc__explain dt {
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.fc__explain dd {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.fc__actions,
	.fc__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.fc__list,
	.fc__strips,
	.fc__bullets {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.fc__bullets {
		padding-left: var(--rt-space-5);
		list-style: disc;
	}
	.fc__strip {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3);
		border-radius: var(--rt-radius-card);
		background: var(--rt-wash);
	}
	.fc__strip--high {
		border-left: var(--rt-space-1) solid var(--rt-blue);
	}
	.fc__image {
		width: 100%;
		border-radius: var(--rt-radius-card);
	}
	.fc__shorts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.fc__x-image {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--rt-radius-card);
	}
</style>

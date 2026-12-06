<script>
	/**
	 * One item in the home Feed, drawn from design-system pieces by its kind (feed.js and
	 * feedItems.js build them). Under each item: a New tag until it has been on screen, why it's
	 * here with Show less like this (personal picks only), and a bookmark on stories, episodes
	 * and Behind the Shine.
	 */
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import Kicker from '#lib/components/Kicker/Kicker.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import VideoRail from '#lib/components/VideoRail/VideoRail.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { runDealHref } from './personal.js';
	import { countdown, featuredStats } from './feedItems.js';

	let { item, isNew = false, saved = false, onsave, onshowless } = $props();

	const POST_PREVIEW_CHARS = 180;
	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction', 'reactions')} · ${count(p.comments, 'reply', 'replies')}`;
	const dateLabel = (at) =>
		new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
	const external = (href) => /^https?:/.test(href ?? '');

	const SAVEABLE = new Set(['story', 'episode', 'bts']);
	const saveable = $derived(SAVEABLE.has(item.kind) && item.href && item.title);

	// Quiz: the member's pick, then whether it was right.
	let picked = $state('');
	// Featured market: which of this week's markets is showing.
	let featuredId = $state('');
	const featured = $derived(
		item.kind === 'featured'
			? (item.options.find((m) => m.id === featuredId) ?? item.options[0])
			: null
	);
	const featuredInfo = $derived(featured ? featuredStats(featured) : null);
</script>

{#snippet tools()}
	{#if isNew || item.reason || saveable}
		<div class="fi__tools">
			{#if isNew}<Tag kind="accent" label="New" />{/if}
			{#if item.reason}
				<span class="fi__why">Why you’re seeing this: {item.reason}</span>
				<Button variant="link" size="small" onclick={() => onshowless?.(item)}
					>Show less like this</Button
				>
			{/if}
			{#if saveable}
				<span class="fi__save">
					<Button
						variant="ghost"
						size="small"
						shape="circle"
						aria-label={saved ? `Remove “${item.title}” from Saved` : `Save “${item.title}”`}
						aria-pressed={saved}
						onclick={() => onsave?.(item)}
					>
						<Icon name="bookmark" size={20} weight={saved ? 'fill' : 'regular'} />
					</Button>
				</span>
			{/if}
		</div>
	{/if}
{/snippet}

{#if item.kind === 'post'}
	<a class="fi__plain" href={item.href}>
		<ActivityRow
			avatarSrc={item.post.avatarSrc}
			handle={item.post.handle}
			time={relativeTime(item.post.createdAt)}
			cityLabel={item.post.cityLabel}
			text={preview(item.post.body)}
			meta={postMeta(item.post)}
		/>
	</a>
	{@render tools()}
{:else if item.kind === 'members'}
	<div class="fi__card">
		<Kicker label="New members" />
		{#each item.members as m (m.handle)}
			<FollowRow
				name={m.name}
				handle={m.handleLabel}
				bio={m.bio}
				avatarSrc={m.avatarSrc}
				href={m.href}
				followable={false}
			/>
		{/each}
	</div>
	{@render tools()}
{:else if item.kind === 'trending'}
	{@const t = item.trending}
	<article class="fi__card fi__card--lead" aria-labelledby="{item.id}-title">
		<Kicker label="Trending now" tone="blue" />
		<h3 class="fi__title" id="{item.id}-title">{t.headline}</h3>
		<dl class="fi__explain">
			{#if t.happening}<div>
					<dt>What’s happening</dt>
					<dd>{t.happening}</dd>
				</div>{/if}
			{#if t.why}<div>
					<dt>Why it matters</dt>
					<dd>{t.why}</dd>
				</div>{/if}
			{#if t.todo}<div>
					<dt>What to do</dt>
					<dd>{t.todo}</dd>
				</div>{/if}
		</dl>
		<div class="fi__actions">
			{#if t.tool}<Button variant="outline" size="compact" href={t.tool.href}>{t.tool.label}</Button
				>{/if}
			<Button variant="link" size="small" href={t.discussHref}>Discuss it in the forums</Button>
		</div>
		{#if t.also.length}
			<LatestList
				title="Also trending"
				items={t.also.map((a, i) => ({
					id: `${item.id}-${i}`,
					time: '',
					headline: a.headline,
					href: a.href
				}))}
			/>
		{/if}
		{#if t.sources}<p class="fi__meta">Sources · {t.sources}</p>{/if}
	</article>
{:else if item.kind === 'bts'}
	{@const issue = item.issue}
	<article class="fi__card" aria-labelledby="{item.id}-title">
		<Kicker label="Behind the Shine" tone="blue" />
		{#if issue.image}<img class="fi__masthead" src={issue.image} alt="Behind the Shine" />{/if}
		<h3 class="fi__title" id="{item.id}-title">{item.title}</h3>
		<p class="fi__meta">{dateLabel(Date.parse(issue.sentAt))}</p>
		{#if issue.bullets.length}
			<p class="fi__label">In this week’s BTS</p>
			<ul class="fi__bullets">
				{#each issue.bullets as b, i (i)}<li>{b}</li>{/each}
			</ul>
		{/if}
		<div class="fi__actions">
			<Button variant="outline" size="compact" href={issue.url}>Read the issue</Button>
		</div>
	</article>
	{@render tools()}
{:else if item.kind === 'calendar'}
	<section class="fi__card" aria-labelledby="{item.id}-title">
		<Kicker label="Market update" tone="blue" />
		<h3 class="fi__title" id="{item.id}-title">Reports that could move the market</h3>
		<ul class="fi__strips">
			{#each item.events as e (e.id)}
				<li class="fi__strip" class:fi__strip--high={e.impact === 'high'}>
					<div class="fi__strip-head">
						{#if e.impact === 'high'}<Tag kind="accent" label="High impact" />{/if}
						<Tag label={countdown(e.date)} />
						<span class="fi__meta">{e.name} · {dateLabel(Date.parse(e.date))}</span>
					</div>
					<b class="fi__strip-q"
						>{#if e.href}<a href={e.href}>{e.question}</a>{:else}{e.question}{/if}</b
					>
					{#if e.why}<span class="fi__strip-why">{e.why}</span>{/if}
				</li>
			{/each}
		</ul>
	</section>
{:else if item.kind === 'live'}
	<div class="fi__card">
		<LatestList title="Upcoming live events" items={item.rows} />
	</div>
	{@render tools()}
{:else if item.kind === 'x'}
	<div class="fi__card">
		<Kicker label="Join the conversation" />
		<ActivityRow
			handle="davidgreene24"
			time={item.x.createdAt ? relativeTime(item.x.createdAt) : ''}
			text={item.x.text}
			meta="{count(item.x.replies, 'reply', 'replies')} · {count(
				item.x.reposts,
				'repost',
				'reposts'
			)} · {count(item.x.likes, 'like', 'likes')}"
		/>
		<div class="fi__actions">
			<Button variant="link" size="small" href={item.x.url} target="_blank" rel="noopener"
				>View on X</Button
			>
		</div>
	</div>
	{@render tools()}
{:else if item.kind === 'shorts'}
	<div class="fi__card">
		<VideoRail title="Real Talk Shorts" href="/videos" videos={item.shorts} />
	</div>
	{@render tools()}
{:else if item.kind === 'win'}
	{@const w = item.win}
	<StoryRow
		href={w.handle ? `/profile/${encodeURIComponent(w.handle)}` : (w.learn?.href ?? '/forums')}
		kicker={w.strategy ? `Member win · ${w.strategy}` : 'Member win'}
		title={w.sentence}
		meta={[w.firstName, w.city].filter(Boolean).join(' · ')}
		image={w.image}
		imageAlt="{w.firstName}’s property"
	/>
	<div class="fi__actions fi__actions--under">
		{#if w.handle}
			<Button variant="outline" size="compact" href="/profile/{encodeURIComponent(w.handle)}"
				>Meet {w.firstName}</Button
			>
		{/if}
		{#if w.learn}<Button variant="link" size="small" href={w.learn.href}>{w.learn.label}</Button
			>{/if}
	</div>
	{@render tools()}
{:else if item.kind === 'deal'}
	<StoryRow
		href={item.href}
		kicker="Deal of the Week"
		title={item.title}
		dek={item.dek}
		meta={item.meta}
	/>
	<div class="fi__actions fi__actions--under">
		<Button variant="outline" size="compact" href={item.analyzeHref}>Analyze it</Button>
		<Button variant="link" size="small" href={item.href}>See analyses and vote</Button>
	</div>
	{@render tools()}
{:else if item.kind === 'quiz'}
	{@const q = item.quiz}
	<section class="fi__card" aria-labelledby="{item.id}-title">
		<Kicker label="Quick quiz" tone="blue" />
		<h3 class="fi__title" id="{item.id}-title">{q.question}</h3>
		<div class="fi__options">
			{#each q.options as o (o.id)}
				<Button
					variant={picked === o.id ? 'secondary' : 'outline'}
					size="compact"
					disabled={!!picked}
					onclick={() => (picked = o.id)}>{o.label}</Button
				>
			{/each}
		</div>
		<p class="fi__result" aria-live="polite">
			{#if picked}
				<b>{picked === q.answer ? 'Right!' : 'Not quite.'}</b>
				{#if picked !== q.answer}The answer is {q.options.find((o) => o.id === q.answer)
						?.label}.{/if}
				{q.explanation}
			{/if}
		</p>
	</section>
	{@render tools()}
{:else if item.kind === 'fact'}
	<aside class="fi__card" aria-label="Did you know?">
		<Kicker label="Did you know?" tone="blue" />
		<p class="fi__fact">{item.fact.text}</p>
		{#if item.fact.source}
			<p class="fi__meta">
				Source · {item.fact.source}{item.fact.asOf ? ` · as of ${item.fact.asOf}` : ''}
			</p>
		{/if}
	</aside>
	{@render tools()}
{:else if item.kind === 'run'}
	<section class="fi__card" aria-label="Run the numbers">
		<Kicker label="Run the numbers" tone="blue" />
		<div class="fi__tiles fi__tiles--one">
			<CalculatorTile
				href={item.calc.href}
				icon={item.calc.icon}
				name={item.calc.name}
				note={item.why}
			/>
		</div>
		<p class="fi__meta">
			{item.runsNote}{item.runsNote ? ' · ' : ''}<a href="/analyze">All calculators</a>
		</p>
	</section>
{:else if item.kind === 'company'}
	<section class="fi__card" aria-label="From David’s companies">
		<div class="fi__tiles fi__tiles--one">
			<div class="fi__company">
				<CalculatorTile
					href={item.tile.href}
					icon={item.tile.icon}
					name={item.tile.name}
					note={item.tile.note}
				/>
				<span class="fi__fine">{item.tile.fine}</span>
			</div>
		</div>
	</section>
{:else if item.kind === 'featured' && featured}
	<section class="fi__card" aria-labelledby="{item.id}-title">
		<div class="fi__head">
			<Kicker label="Featured market" tone="blue" />
			{#if item.options.length > 1}
				<SegmentedControl
					size="small"
					label="Pick a featured market"
					active={featured.id}
					options={item.options.map((m) => ({ id: m.id, label: m.name }))}
					onchange={(id) => (featuredId = id)}
				/>
			{/if}
		</div>
		<h3 class="fi__title" id="{item.id}-title">
			<a href="/learn/markets/{featured.id}">{featuredInfo.name}</a>
		</h3>
		{#if featuredInfo.why}<p class="fi__dek">{featuredInfo.why}</p>{/if}
		{#if featuredInfo.stats.length}<StatStrip size="body" stats={featuredInfo.stats} />{/if}
		<div class="fi__actions">
			<Button variant="outline" size="compact" href={runDealHref(featured.metrics)}
				>Run a deal here</Button
			>
			<Button variant="link" size="small" href="/learn/markets/{featured.id}"
				>Why it’s trending</Button
			>
		</div>
	</section>
{:else}
	<StoryRow
		href={item.href}
		kicker={item.kicker}
		title={item.title}
		dek={item.dek}
		meta={item.meta}
		image={item.image}
		imageAlt={item.imageAlt}
	/>
	{#if item.external && external(item.href)}
		<span class="fi__sr">Opens {new URL(item.href).hostname}</span>
	{/if}
	{@render tools()}
{/if}

<style>
	.fi__plain {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.fi__card {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.fi__card--lead {
		padding-top: 0.5rem;
	}
	.fi__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.fi__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.fi__title a {
		color: inherit;
	}
	.fi__dek,
	.fi__fact {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.fi__meta,
	.fi__fine,
	.fi__why,
	.fi__label {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.fi__meta a {
		color: var(--rt-ink);
	}
	.fi__label {
		font-weight: var(--rt-title-weight);
	}
	.fi__explain {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0;
	}
	.fi__explain dt {
		font-weight: var(--rt-title-weight);
	}
	.fi__explain dd {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.fi__bullets {
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.fi__masthead {
		width: 100%;
		height: auto;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.fi__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.fi__actions--under {
		padding-top: 0.75rem;
	}
	.fi__options {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.fi__result {
		margin: 0;
		min-height: var(--rt-body-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.fi__strips {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.fi__strip {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.fi__strip--high {
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}
	.fi__strip-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.fi__strip-q a {
		color: inherit;
	}
	.fi__strip-why {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.fi__tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}
	.fi__tiles--one {
		grid-template-columns: minmax(0, 20rem);
	}
	.fi__company {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}
	.fi__tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.75rem;
		padding: 0.5rem 0 0.75rem;
		border-bottom: 1px solid var(--rt-line);
		margin-top: -1px;
	}
	.fi__save {
		margin-left: auto;
	}
	.fi__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@media (max-width: 767px) {
		.fi__tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>

<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import StageMark from '#lib/components/StageMenu/StageMark.svelte';
	import * as forum from '#lib/forums/api.js';
	import { upcomingWebinars } from '#lib/webinars.js';
	import FeedbackDone from './FeedbackDone.svelte';
	import { listDeals, onDealChange, passedForumTest } from './deals.js';
	import { nextStep } from './steps.js';

	const SHOWN = 4;

	let deals = $state([]);
	let comments = $state([]);
	let commentsLoaded = $state(false);
	let moved = $state('');

	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const watching = $derived(deals.filter((d) => d.stage === 'watch'));
	const inForums = $derived(deals.filter((d) => d.forumPost && !passedForumTest(d)));
	const moving = $derived(deals.filter((d) => ['offer', 'escrow', 'prep'].includes(d.stage)));
	const webinars = upcomingWebinars();
	const stageLabel = { offer: 'Offer', escrow: 'Escrow', prep: 'Prep' };

	const isComment = (n) => /repl|comment/i.test(n.kind) && n.href.startsWith('/forums/');

	onMount(() => {
		deals = listDeals();
		const stop = onDealChange(() => (deals = listDeals()));
		forum
			.listNotifications({ limit: 30 })
			.then((found) => (comments = found.filter(isComment).slice(0, SHOWN)))
			.catch(() => (comments = []))
			.finally(() => (commentsLoaded = true));
		return stop;
	});
</script>

<section class="work" aria-label="What you’re working on">
	<SectionHead title="What you’re working on" level={2} size="title" />
	<div class="work__grid">
		<article class="work__window" aria-labelledby="work-watch">
			<header class="work__head">
				<StageMark stage="watch" />
				<h3 id="work-watch" class="work__title">On your watchlist</h3>
				<span class="work__count">{watching.length}</span>
			</header>
			{#each watching.slice(0, SHOWN) as deal, i (deal.id)}
				<ListRow
					compact
					title={deal.title}
					sub={deal.sub}
					href={dealHref(deal)}
					divider={i < Math.min(watching.length, SHOWN) - 1}
				/>
			{:else}
				<p class="work__empty">Nothing on your watchlist. Save a property to keep an eye on it.</p>
			{/each}
			<div class="work__foot">
				<Button variant="ghost" size="compact" href="/deals">Open the deal funnel</Button>
			</div>
		</article>

		<article class="work__window" aria-labelledby="work-forums">
			<header class="work__head">
				<StageMark stage="analyze" />
				<h3 id="work-forums" class="work__title">Deals in the forums</h3>
				<span class="work__count">{inForums.length}</span>
			</header>
			{#each inForums as deal (deal.id)}
				<div class="work__item">
					<ListRow
						compact
						divider={false}
						title={deal.title}
						sub="Posted in Review my deal {forum.relativeTime(deal.forumPost.at)}"
						href="/forums/{encodeURIComponent(deal.forumPost.id)}"
					/>
					<FeedbackDone
						{deal}
						ondone={() => {
							moved = deal.title;
							deals = listDeals();
						}}
					/>
				</div>
			{:else}
				{#if moved}
					<p class="work__moved" role="status">
						Feedback is in. {moved} moved to Offer.
					</p>
				{/if}
				<p class="work__empty">
					No deals out for review. Drop one in Review my deal from its Analyze step.
				</p>
			{/each}
		</article>

		<article class="work__window" aria-labelledby="work-comments">
			<header class="work__head">
				<h3 id="work-comments" class="work__title">Comments on your posts</h3>
				<span class="work__count">{comments.length}</span>
			</header>
			{#each comments as note, i (note.id)}
				<ListRow
					compact
					title={note.actorHandle ? `@${note.actorHandle}` : 'A member'}
					sub={note.text}
					amountSub={forum.relativeTime(note.createdAt)}
					href={note.href}
					divider={i < comments.length - 1}
				/>
			{:else}
				<p class="work__empty">
					{commentsLoaded ? 'No new comments on your posts.' : 'Checking for comments…'}
				</p>
			{/each}
			<div class="work__foot">
				<Button variant="ghost" size="compact" href="/me/notifications">All notifications</Button>
			</div>
		</article>

		<article class="work__window" aria-labelledby="work-moving">
			<header class="work__head">
				<StageMark stage="offer" />
				<h3 id="work-moving" class="work__title">Deals in Offer, Escrow and prep</h3>
				<span class="work__count">{moving.length}</span>
			</header>
			{#each moving.slice(0, SHOWN) as deal, i (deal.id)}
				{@const next = nextStep(deal, deal.stage)}
				<ListRow
					compact
					title={deal.title}
					sub={next ? `Next: ${next.title}` : `${stageLabel[deal.stage]}: all steps done`}
					amountSub={stageLabel[deal.stage]}
					href={dealHref(deal)}
					divider={i < Math.min(moving.length, SHOWN) - 1}
				/>
			{:else}
				<p class="work__empty">No deals in Offer, Escrow or prep yet.</p>
			{/each}
		</article>

		<article class="work__window" aria-labelledby="work-webinars">
			<header class="work__head">
				<h3 id="work-webinars" class="work__title">Upcoming webinars</h3>
				<span class="work__count">{webinars.length}</span>
			</header>
			{#each webinars.slice(0, SHOWN) as webinar, i (webinar.id)}
				<ListRow
					compact
					title={webinar.title}
					amountSub={new Date(webinar.startsAt).toLocaleString('en-US', {
						month: 'short',
						day: 'numeric',
						hour: 'numeric',
						minute: '2-digit'
					})}
					href={webinar.href}
					divider={i < Math.min(webinars.length, SHOWN) - 1}
				/>
			{:else}
				<p class="work__empty">No webinars on the calendar yet.</p>
			{/each}
		</article>
	</div>
</section>

<style>
	.work {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.work__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: var(--rt-space-3);
	}
	.work__window {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.work__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.work__title {
		flex: 1;
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.work__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-variant-numeric: tabular-nums;
	}
	.work__item {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
	}
	.work__item:last-of-type {
		border-bottom: none;
	}
	.work__empty {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.work__moved {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
	}
	.work__foot {
		margin-top: auto;
	}
</style>

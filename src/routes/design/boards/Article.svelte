<script>
	/** Canvas artboard N3 — Article · paywall after 4 reads. */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { sections, live, tickers, menu as newsMenu, paywallLinks } from './news-data.js';

	let section = $state('news');
	let menuOpen = $state(false);

	const topics = ['Rent report', 'Price cuts', 'New builds', 'Insurance', 'Track PHX'].map(
		(label) => ({ id: label, label, href: '#' })
	);
</script>

<section class="board">
	<p class="board__no">N3 · Article · paywall after 4 reads</p>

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

		<div class="topics">
			<div class="topics__inner">
				<TopicRail variant="nav" label="Phoenix:" {topics} active="Rent report" />
			</div>
		</div>

		<div class="story">
			<ArticleReader
				section="Markets"
				market="PHX"
				sentiment="up"
				sentimentLabel="3.1%"
				headline="Phoenix rents rise for a fourth month as listings pile up"
				dek="Median rent hit $2,140 in October while price cuts spread across the east valley. Here’s what it means if you’re buying."
				author="RealTalk markets desk"
				meta="Nov 10, 2026 · 6 min read · 9 sources"
				image="/design/covers/desert-skyline.svg"
				imageAlt="Desert skyline over the east valley at sunset"
				caption="East valley, October. Rents rose for a fourth month while 22% of listings cut their price."
				body={[
					'Phoenix rents climbed again in October, the fourth monthly gain in a row. Member leases put the median three-bedroom at $2,140, up $64 from a year ago.'
				]}
			/>
		</div>

		<Paywall
			variant="sheet"
			contained
			progress={{ used: 5, limit: 5, noun: 'stories' }}
			title="Keep reading with RealTalk Plus"
			note="One flat price, no per-door fees. Free keeps working."
			benefits={[
				'Every story and market, past the 5 free a month',
				'Unlimited deal checks, not 4 a month',
				'Badges stay free on every plan'
			]}
			plans={[
				{
					id: 'yearly',
					label: 'Yearly',
					price: '$99',
					unit: '/year',
					note: '$8.25 a month, billed yearly',
					badge: 'Save 31%',
					best: true,
					cta: 'Get yearly'
				},
				{
					id: 'monthly',
					label: 'Monthly',
					price: '$12',
					unit: '/month',
					note: 'Cancel in one click',
					badge: '',
					best: false,
					cta: 'Get monthly'
				}
			]}
			terms="Cancel in one click. We remind you 3 days before you’re charged."
			links={paywallLinks}
		/>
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
		position: relative;
		overflow: hidden;
		min-height: 73.75rem;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}

	.topics {
		background: var(--rt-paper);
		border-bottom: 1px solid var(--rt-line);
	}
	.topics__inner,
	.story {
		max-width: 80rem;
		margin: 0 auto;
		padding: 0 2rem;
	}

	/* Room under the story for the paywall sheet. */
	.story {
		padding: 3rem 2rem 22.5rem;
	}
</style>

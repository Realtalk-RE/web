<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { feedbackHref } from '#lib/beta.js';

	const INCLUDED = [
		{
			name: 'Calculators',
			note: 'Every calculator, Make it work and deal checks',
			href: '/analyze'
		},
		{
			name: 'Deal Funnel and My doors',
			note: 'Track deals from analysis to closing',
			href: '/funnel'
		},
		{
			name: 'Markets',
			note: 'Search any city, Find my market, cash flow and growth scores, neighborhoods, Compare',
			href: '/learn/markets'
		},
		{
			name: 'Learn › Construction',
			note: 'How houses are built and fixed',
			href: '/learn/construction'
		},
		{ name: 'News, podcasts and videos', note: 'Every story, no monthly limit', href: '/' },
		{ name: 'Forums', note: 'Post deals and get feedback', href: '/forums' },
		{ name: 'Map and prices', note: 'Markets on the map and what people paid', href: '/map' },
		{ name: 'Free guides', note: 'Guides and checklists', href: '/guides' }
	];

	const COMING = [
		'Alerts when someone replies to you',
		'Reporting posts and profiles',
		'Daily rates from The One Brokerage',
		'The Behind the Shine textletter',
		'New forum channels',
		'RealTalk Recommends: our picks of markets to look at'
	];
</script>

<Seo
	title="About the beta"
	description="RealTalk is in beta: every feature is free while we test. Here's what's included and how to send feedback."
/>

<PageSheet
	title="About the beta"
	intro="RealTalk is in beta. Every feature is free for members while we test, and your feedback shapes what we build next."
>
	<div class="bt">
		<Card plainOnPhone>
			<div class="bt__card">
				<h2>Tell us what you think</h2>
				<p>Something broken, confusing or missing? Tell us. Every note gets read.</p>
				<div><Button variant="primary" href={feedbackHref('/beta')}>Send feedback</Button></div>
			</div>
		</Card>

		<section aria-label="What’s included" class="bt__section">
			<SectionHead title="What’s included" level={2} size="title" />
			<ul class="bt__list">
				{#each INCLUDED as f (f.name)}
					<li>
						<a href={f.href}>{f.name}</a>
						<span>{f.note}</span>
					</li>
				{/each}
			</ul>
		</section>

		<section aria-label="Coming soon" class="bt__section">
			<SectionHead title="Coming soon" level={2} size="title" />
			<ul class="bt__soon">
				{#each COMING as c (c)}<li>{c}</li>{/each}
			</ul>
		</section>

		<p class="bt__note">
			When the beta ends, the basics stay free and some features become part of a paid plan. We’ll
			tell members before anything changes.
		</p>
	</div>
</PageSheet>

<style>
	.bt {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.bt__card,
	.bt__section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.bt__card h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.bt__card p,
	.bt__note,
	.bt__soon {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.bt__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.bt__list li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.25rem 1rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.bt__list a {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.bt__list span {
		color: var(--rt-ink-2);
	}
	.bt__soon {
		padding-left: 1.25rem;
	}
</style>

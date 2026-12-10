<script>
	import { useClerkContext } from 'svelte-clerk';
	import Card from '#lib/components/Card/Card.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { featureOn } from '#lib/features.js';
	import { listPortfolio } from '#lib/portfolio/api.js';
	import { metricsOf, totalsOf, money, signed } from '#lib/portfolio/holdings.js';
	import { listDeals, STAGES } from '#lib/vault/deals.js';
	import { listResults, resultHref } from '#lib/calculators/pastResults.js';
	import { loadRates, pct, asOfLabel } from '#lib/rates/rates.js';
	import { listEpisodes, ALL_EPISODES } from '#lib/podcasts/data.js';
	import { listNotifications } from '#lib/forums/api.js';
	import { listMarkets, placeName } from '#lib/learn/markets/data.js';
	import { cardStats } from '#lib/learn/markets/metrics.js';
	import { shortlist, loadShortlist } from '#lib/learn/markets/shortlist.svelte.js';
	import {
		startVisit,
		rememberEquity,
		readRateTarget,
		saveRateTarget,
		sinceLastVisit,
		jumpBackIn,
		topProperties,
		runDealHref
	} from './personal.js';

	const MARKETS_SHOWN = 3;
	const EPISODES_SHOWN = 2;

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let prev = $state(null);
	let ready = $state(false);
	let properties = $state(null);
	let deals = $state([]);
	let results = $state([]);
	let rates = $state(null);
	let episodes = $state([]);
	let notifications = $state([]);
	let allMarkets = $state([]);
	let target = $state(null);
	let targetText = $state('');

	const jumpItems = $derived(
		jumpBackIn({
			deals: deals.map((d) => ({
				...d,
				stageLabel: STAGES.find((s) => s.id === d.stage)?.label ?? ''
			})),
			results: results.map((r) => ({ ...r, href: resultHref(r) }))
		})
	);
	const jumpLead = $derived(jumpItems[0] ?? null);
	const jumpRest = $derived(
		jumpItems.slice(1).map((i) => ({
			id: i.id,
			time: i.time,
			headline: [i.headline, i.detail].filter(Boolean).join(' · '),
			href: i.href
		}))
	);

	const totals = $derived(properties?.length ? totalsOf(properties) : null);
	const activeDeals = $derived(deals.filter((d) => !['vault', 'passed'].includes(d.stage)));
	const dscr = $derived(rates?.rates.find((r) => r.id === 'dscr') ?? null);
	const myMarkets = $derived(
		shortlist.ids
			.map((id) => allMarkets.find((m) => m.id === id))
			.filter(Boolean)
			.slice(0, MARKETS_SHOWN)
	);

	const updates = $derived(
		prev
			? sinceLastVisit({
					since: prev.at,
					episodes,
					notifications,
					rate: dscr,
					equity: totals?.equity ?? null,
					lastEquity: prev.equity
				})
			: []
	);

	const vaultStats = $derived(
		totals
			? [
					{ label: 'Value', value: money(totals.value) },
					{ label: 'Equity', value: money(totals.equity) },
					{
						label: 'Cash flow / mo',
						value: signed(totals.cashFlow),
						...(totals.cashFlow > 0 ? { tone: 'up' } : {})
					}
				]
			: []
	);
	const vaultTop = $derived(properties?.length ? topProperties(properties, metricsOf) : []);

	const showJump = $derived(!!jumpLead);
	const showUpdates = $derived(updates.length > 0);
	const showVault = $derived(!!totals || activeDeals.length > 0);
	const showRates = $derived(!!dscr);
	const showMarkets = $derived(myMarkets.length > 0);
	const anything = $derived(showJump || showUpdates || showVault || showRates || showMarkets);
	const visible = $derived(ready && (anything || signedIn));

	const belowTarget = $derived(dscr && target ? dscr.rate <= target : false);

	$effect(() => {
		prev = startVisit();
		target = readRateTarget();
		targetText = target ? String(target) : '';
		deals = listDeals();
		results = listResults();
		loadShortlist();
		ready = true;
		loadRates().then((r) => (rates = r));
		listEpisodes(ALL_EPISODES, EPISODES_SHOWN)
			.then((list) => (episodes = list))
			.catch(() => {});
		if (shortlist.ids.length) listMarkets().then((body) => (allMarkets = body?.markets ?? []));
	});

	$effect(() => {
		if (!signedIn) return;
		listPortfolio()
			.then((body) => {
				properties = body?.properties ?? [];
				if (properties.length) rememberEquity(totalsOf(properties).equity);
			})
			.catch(() => (properties = null));
		if (featureOn('notifications'))
			listNotifications({ limit: 20 })
				.then((list) => (notifications = list))
				.catch(() => {});
	});

	function saveTarget(event) {
		event.preventDefault();
		const value = Number.parseFloat(targetText);
		target = Number.isFinite(value) && value > 0 && value < 20 ? value : null;
		saveRateTarget(target);
	}
</script>

{#if visible}
	<section class="foryou" aria-labelledby="foryou-title">
		<h2 id="foryou-title" class="foryou__title">For you</h2>
		<div class="foryou__grid">
			{#if jumpLead}
				<div class="foryou__jump">
					<Card flat plainOnPhone>
						<SectionHead title="Jump back in" level={3} />
						<div class="foryou__lead">
							<a class="foryou__lead-name" href={jumpLead.href}>{jumpLead.headline}</a>
							<p class="foryou__stamp">{jumpLead.kicker} · {jumpLead.time}</p>
							{#if jumpLead.detail}<p class="foryou__meta">{jumpLead.detail}</p>{/if}
							<div class="foryou__action">
								<Button size="compact" href={jumpLead.href}>{jumpLead.action}</Button>
							</div>
						</div>
						{#if jumpRest.length}<LatestList title="" items={jumpRest} />{/if}
					</Card>
				</div>
			{/if}

			{#if showUpdates}
				<Card flat plainOnPhone>
					<SectionHead title="Since your last visit" level={3} />
					<LatestList title="" items={updates} />
				</Card>
			{/if}

			{#if showVault}
				<Card flat plainOnPhone>
					<SectionHead title="Your doors" href="/portfolio" level={3} />
					{#if totals}
						<div class="foryou__body">
							<StatStrip stats={vaultStats} />
							{#if vaultTop.length}<LatestList title="" items={vaultTop} />{/if}
						</div>
					{/if}
					{#if activeDeals.length}
						<p class="foryou__note">
							<a href="/funnel"
								>{activeDeals.length}
								{activeDeals.length === 1 ? 'deal' : 'deals'} in your Deal Funnel</a
							>
						</p>
					{/if}
					{#if totals}
						<div class="foryou__action">
							<Button variant="outline" size="compact" href="/portfolio">Update values</Button>
						</div>
					{/if}
				</Card>
			{/if}

			{#if showRates}
				<Card flat plainOnPhone>
					<SectionHead title="Rate watch" href="/rates" level={3} />
					<div class="foryou__body">
						<StatStrip
							stats={[
								{ label: 'DSCR today', value: pct(dscr.rate) },
								...(Number.isFinite(dscr.change)
									? [
											{
												label: 'Since yesterday',
												value: `${dscr.change > 0 ? '+' : ''}${dscr.change}`
											}
										]
									: [])
							]}
						/>
						<form class="foryou__target" onsubmit={saveTarget}>
							<Input
								label="Tell me when it’s at or below (%)"
								bind:value={targetText}
								inputmode="decimal"
							/>
							<Button variant="outline" size="compact" type="submit">Save</Button>
						</form>
						{#if target}
							<p class="foryou__note" aria-live="polite">
								{belowTarget
									? `It’s at or below your ${target}% target today.`
									: `Watching for ${target}% or lower.`}
							</p>
						{/if}
						<p class="foryou__meta">
							The One Brokerage · as of {asOfLabel(rates.asOf)} · NMLS #2142653 · Equal Housing Opportunity
						</p>
					</div>
				</Card>
			{/if}

			{#if showMarkets}
				<Card flat plainOnPhone>
					<SectionHead title="Your markets this week" href="/learn/markets" level={3} />
					<ul class="foryou__markets">
						{#each myMarkets as m (m.id)}
							<li class="foryou__market">
								<a class="foryou__market-name" href="/learn/markets/{m.id}">{placeName(m)}</a>
								<dl class="foryou__stats">
									{#each cardStats(m.metrics).slice(0, 3) as s (s.label)}
										<div>
											<dt>{s.label}</dt>
											<dd>{s.value}</dd>
										</div>
									{/each}
								</dl>
								<a class="foryou__run" href={runDealHref(m.metrics)}>Run a deal here</a>
							</li>
						{/each}
					</ul>
				</Card>
			{/if}

			{#if !anything}
				<Card flat plainOnPhone>
					<EmptyState
						icon="home"
						title="Make home yours"
						note="Save a market, run a deal or add a property, and this space fills with your numbers."
					>
						{#snippet action()}
							<div class="foryou__starts">
								<Button variant="outline" size="compact" href="/learn/markets">Find markets</Button>
								<Button variant="outline" size="compact" href="/analyze">Run a deal</Button>
								<Button variant="outline" size="compact" href="/portfolio">Add a property</Button>
							</div>
						{/snippet}
					</EmptyState>
				</Card>
			{/if}
		</div>
	</section>
{/if}

<style>
	.foryou {
		padding: var(--rt-space-5) 0;
		border-bottom: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.foryou__title {
		margin: 0 0 1rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.foryou__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		gap: var(--rt-space-5);
		align-items: start;
	}
	.foryou__jump {
		grid-column: 1 / -1;
	}
	.foryou__lead {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: var(--rt-space-3) 0;
	}
	.foryou__stamp {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.foryou__lead-name {
		text-decoration: none;
		color: var(--rt-ink);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.foryou__lead .foryou__meta {
		margin: 0;
	}
	.foryou__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}
	.foryou__note,
	.foryou__meta {
		margin: 0.75rem 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.foryou__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.foryou__note a,
	.foryou__run,
	.foryou__market-name {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.foryou__action {
		margin-top: 0.75rem;
	}
	.foryou__target {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
	}
	.foryou__markets {
		list-style: none;
		margin: 0.75rem 0 0;
		padding: 0;
	}
	.foryou__market {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		padding: 0.75rem 0;
	}
	.foryou__market + .foryou__market {
		border-top: 1px solid var(--rt-line);
	}
	.foryou__stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.foryou__stats dt {
		color: var(--rt-ink-2);
	}
	.foryou__stats dd {
		margin: 0;
		font-weight: var(--rt-title-weight);
	}
	.foryou__run {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.foryou__starts {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
</style>

<script>
	import { browser } from '$app/environment';
	import Button from '#lib/components/Button/Button.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { markets } from '#lib/market/markets.js';
	import { castIndexVote, listIndexVotes } from '#lib/market/indexVotes.js';
	import { NATIONAL, loadVotes, saveVotes, toIndexChart } from '#lib/market/rentBuyIndex.js';

	const tabs = [
		{ id: NATIONAL, label: 'National' },
		...markets.map((m) => ({ id: m.code, label: m.name }))
	];

	let code = $state(NATIONAL);
	let votes = $state(browser ? loadVotes(localStorage) : {});
	let server = $state(null);

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	$effect(() => {
		const viewer = signedIn;
		listIndexVotes()
			.then((scopes) => viewer === signedIn && (server = scopes))
			.catch(() => (server = null));
	});

	const name = $derived(tabs.find((t) => t.id === code)?.label ?? 'National');
	const chart = $derived(toIndexChart({ code, name, votes, server: signedIn ? server : null }));
	const mine = $derived((signedIn && server ? server[code]?.mine : votes[code]) ?? '');
	const leaning = $derived(
		chart.index === 50 ? 'Split' : chart.index > 50 ? 'Leans buy' : 'Leans rent'
	);

	async function cast(answer) {
		if (signedIn && server) {
			const before = server;
			const mineNow = server[code]?.mine ?? '';
			const bump = (tally, key, by) => ({ ...tally, [key]: Math.max(0, tally[key] + by) });
			const apply = (scope) => {
				let t = server[scope] ?? { buy: 0, rent: 0, mine: '' };
				if (mineNow) t = bump(t, mineNow, -1);
				if (answer) t = bump(t, answer, 1);
				return { ...t, mine: scope === code ? answer : t.mine };
			};
			const scopes = code === NATIONAL ? [NATIONAL] : [code, NATIONAL];
			server = { ...server, ...Object.fromEntries(scopes.map((s) => [s, apply(s)])) };
			try {
				server = await castIndexVote(code, answer);
			} catch {
				server = before;
			}
			return;
		}
		const next = { ...votes };
		if (answer) next[code] = answer;
		else delete next[code];
		votes = next;
		if (browser) saveVotes(localStorage, next);
	}
</script>

<section class="index" aria-label="Buy or rent index">
	<TopicRail
		variant="chips"
		topics={tabs}
		active={code}
		onchange={(id) => (code = id)}
		label="Index by city"
	/>
	<TrendChart
		title={chart.title}
		value={chart.value}
		change={chart.change}
		up={chart.up}
		points={chart.points}
		min={chart.min}
		max={chart.max}
		tone="var(--rt-blue)"
		versus={{ points: chart.rentPoints, tone: 'var(--rt-error)' }}
		legend={[
			{ label: `Buy ${chart.buyPct}%`, tone: 'var(--rt-blue)' },
			{ label: `Rent ${chart.rentPct}%`, tone: 'var(--rt-error)' }
		]}
		xTicks={chart.xTicks}
		label={chart.label}
		tips={chart.tips}
	/>
	<div class="index__poll">
		<p class="index__question">
			Does it make sense to buy or rent in {name === 'National' ? 'your city' : name}?
		</p>
		{#if !mine}
			<div class="index__answers" role="group" aria-label="Buy or rent">
				<Button variant="primary" size="compact" onclick={() => cast('buy')}>Buy</Button>
				<Button variant="outline" size="compact" onclick={() => cast('rent')}>Rent</Button>
			</div>
		{:else}
			<p class="index__result" role="status">
				You said {mine}. {chart.buyPct}% buy · {chart.rentPct}% rent
			</p>
			<Button variant="outline" size="compact" onclick={() => cast('')}>Change vote</Button>
		{/if}
	</div>
	<p class="index__source">
		{leaning} · {chart.total.toLocaleString('en-US')} votes · Starter numbers plus member votes
	</p>
</section>

<style>
	.index {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.index__poll {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4) var(--rt-space-4);
	}
	.index__question {
		margin: 0;
		flex: 1 1 14rem;
		font-weight: 600;
	}
	.index__answers {
		display: flex;
		gap: var(--rt-space-2);
	}
	.index__result {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.index__source {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

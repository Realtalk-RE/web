<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import ScoreMeter from '#lib/learn/markets/ScoreMeter.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import { TIERS, compareGroups } from '#lib/learn/markets/metrics.js';
	import { getMarket, listMarkets, placeName } from '#lib/learn/markets/data.js';

	// Up to three markets side by side. The picks live in the address (?ids=a,b,c) so a
	// comparison can be shared or bookmarked.
	const SLOTS = 3;
	const SCORE_ROWS = [
		{ kind: 'cashflow', title: 'Cash flow' },
		{ kind: 'growth', title: 'Growth' },
		{ kind: 'str', title: 'Short-term rental' },
		{ kind: 'flip', title: 'Flip' },
		{ kind: 'brrrr', title: 'BRRRR' },
		{ kind: 'safety', title: 'Safety' }
	];
	const NONE = 'None';

	let result = $state(null);

	$effect(() => {
		listMarkets().then((r) => (result = r));
	});

	const markets = $derived(result?.markets ?? []);
	const byId = $derived(Object.fromEntries(markets.map((m) => [m.id, m])));
	const optionLabel = (m) => `${placeName(m)} · ${TIERS[m.tier]?.label ?? m.tier}`;
	const byLabel = $derived(Object.fromEntries(markets.map((m) => [optionLabel(m), m])));
	const options = $derived(
		[...markets].sort((a, b) => a.name.localeCompare(b.name)).map(optionLabel)
	);

	const ids = $derived(
		(page.url.searchParams.get('ids') ?? '')
			.split(',')
			.filter((id) => id && byId[id])
			.slice(0, SLOTS)
	);
	// The list carries only a few numbers; each picked market's full report loads on its own.
	let full = $state({});
	$effect(() => {
		for (const id of ids) {
			if (id in full) continue;
			full[id] = null;
			getMarket(id).then((m) => (full[id] = m ?? byId[id]));
		}
	});
	const picked = $derived(ids.map((id) => full[id] ?? byId[id]));
	const groups = $derived(compareGroups(picked));

	function choose(slot, label) {
		const next = [...ids];
		const m = byLabel[label];
		if (m) next[slot] = m.id;
		else next.splice(slot, 1);
		const unique = [...new Set(next.filter(Boolean))];
		// Commas stay readable in the address (ids are slugs, so nothing else needs escaping).
		const query = unique.length ? `?ids=${unique.map(encodeURIComponent).join(',')}` : '';
		goto(`${page.url.pathname}${query}`, { replace: true, reset: false });
	}

	// Show one empty picker after the filled ones, up to three.
	const slots = $derived(Array.from({ length: Math.min(SLOTS, ids.length + 1) }, (_, i) => i));
</script>

<Seo
	title="Compare markets"
	description="Compare real estate markets side by side: cash flow and growth scores, jobs, rents, crime, supply and more."
/>

<PageSheet
	title="Compare markets"
	intro="Put up to three markets side by side. The best number in each row is marked, where it’s clear which way is better for an investor."
>
	<div class="cp">
		<Button variant="link" size="compact" href="/map#research">← All markets</Button>

		<MarketGate>
			{#if result?.viewerTier === 'free'}
				<MarketGate
					need="plus"
					tier="free"
					title="Compare markets with RealTalk Plus"
					note="Put any three markets side by side, every number, with the best one in each row marked."
				/>
			{:else if !result}
				<Skeleton kind="card" count={1} label="Loading markets" />
			{:else if !markets.length}
				<EmptyState
					icon="map"
					title="Market research is coming soon"
					note="Once market data is connected you can compare any markets here."
				/>
			{:else}
				<div class="cp__pickers">
					{#each slots as slot (slot)}
						<Select
							label="Market {slot + 1}"
							options={slot < ids.length ? options : [NONE, ...options]}
							value={picked[slot] ? optionLabel(picked[slot]) : NONE}
							onchange={(label) => choose(slot, label)}
						/>
					{/each}
				</div>

				{#if picked.length}
					<MarketGate {ids}>
						<div class="cp__scroll">
							<table class="cp__table">
								<thead>
									<tr>
										<th scope="col"><span class="cp__sr">Market</span></th>
										{#each picked as m (m.id)}
											<th scope="col">
												<a class="cp__name" href="/map/markets/{m.id}">{placeName(m)}</a>
												<span class="cp__tier">{TIERS[m.tier]?.label ?? m.tier}</span>
											</th>
										{/each}
									</tr>
								</thead>
								<tbody>
									{#each SCORE_ROWS as r (r.kind)}
										<tr>
											<th scope="row">{r.title} score</th>
											{#each picked as m (m.id)}
												<td>
													<ScoreMeter
														score={m.scores?.[r.kind]}
														label="{placeName(m)} {r.title.toLowerCase()} score"
													/>
												</td>
											{/each}
										</tr>
									{/each}
									{#if picked.some((m) => m.rental)}
										<tr>
											<th scope="row">Rental demand</th>
											{#each picked as m (m.id)}
												<td>{m.rental?.label ?? '—'}</td>
											{/each}
										</tr>
									{/if}
								</tbody>
								{#each groups as g (g.id)}
									<tbody>
										<tr class="cp__group">
											<th scope="colgroup" colspan={picked.length + 1}>{g.title}</th>
										</tr>
										{#each g.rows as row (row.key)}
											<tr>
												<th scope="row">{row.label}</th>
												{#each row.cells as cell, i (i)}
													<td class:cp__best={cell.best}>
														{cell.value}{#if cell.best}<span class="cp__badge">Best</span>{/if}
													</td>
												{/each}
											</tr>
										{/each}
									</tbody>
								{/each}
							</table>
						</div>
						<SourceLine sources={result.sources} asOf={result.asOf} />
					</MarketGate>
				{:else}
					<p class="cp__hint">Pick a market to start.</p>
				{/if}
			{/if}
		</MarketGate>
	</div>
</PageSheet>

<style>
	.cp {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.cp__pickers {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: 1rem;
		width: 100%;
	}
	/* Long market lists scroll inside the picker's menu. */
	.cp__pickers :global(.rt-select__menu) {
		max-height: 20rem;
		overflow-y: auto;
	}
	.cp__scroll {
		width: 100%;
		overflow-x: auto;
	}
	.cp__table {
		width: 100%;
		min-width: 36rem;
		border-collapse: collapse;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	.cp__table th,
	.cp__table td {
		padding: var(--rt-space-3) 0.75rem;
		border-bottom: 1px solid var(--rt-line);
		text-align: left;
		vertical-align: middle;
	}
	.cp__table tbody th {
		font-weight: normal;
		color: var(--rt-ink-2);
		width: 14rem;
	}
	.cp__table thead th {
		vertical-align: bottom;
	}
	.cp__name {
		display: block;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.cp__tier {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: normal;
		color: var(--rt-ink-2);
	}
	.cp__group th {
		padding-top: 1.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink) !important;
	}
	.cp__best {
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.cp__badge {
		margin-left: 0.5rem;
		padding: 0.125rem 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.cp__hint {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.cp__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>

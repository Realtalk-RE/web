<script>
	import Button from '#lib/components/Button/Button.svelte';
	import MathRows from './MathRows.svelte';
	import PlanButton from './PlanButton.svelte';
	import RentWays from './RentWays.svelte';
	import UnitRent from './UnitRent.svelte';
	import { featureOn } from '#lib/features.js';
	import { consultLink } from '#lib/doors/links.js';
	import { percent, returnsOf, equityOf, signedUsd, usd } from '#lib/doors/numbers.js';
	import { advisorFor } from './advisors.js';
	import { afterMove, investmentChange, timeFor } from './moves.js';

	let { house, area, move, plan, ontoggle, onunitrent } = $props();

	const now = $derived(returnsOf(house));
	const after = $derived(move.apply ? afterMove(house, move) : null);
	const rows = $derived.by(() => {
		if (!after) return [];
		const equity = equityOf(house);
		const change = investmentChange(house, move);
		const list = [
			{
				label: move.type === 'swap' ? 'Equity, after selling costs' : 'Equity',
				was: usd(equity),
				now: usd(after.equity)
			}
		];
		if (!after.sold && after.cashFlow >= 0 && after.equity > 0)
			list.push({
				label: 'Return on equity',
				was: now.onEquity === null ? '–' : percent(now.onEquity),
				now: percent((after.cashFlow * 12) / after.equity)
			});
		if (change)
			list.push({
				label: 'Return on initial investment',
				was: percent(change.was),
				now: change.now === null ? 'All your cash back' : percent(change.now)
			});
		if (after.cash)
			list.push({
				label:
					after.cash > 0
						? after.sold
							? 'Cash you’d bring to closing'
							: 'Cash you put in'
						: after.sold
							? 'Cash to you, before taxes'
							: 'Cash to you',
				now: usd(Math.abs(after.cash))
			});
		return list;
	});
	const advisor = $derived(advisorFor(move, house));
	const better = $derived(after && after.cashFlow >= now.cashFlow);
</script>

<section class="detail" aria-label={move.title}>
	<div>
		<h3>{move.title}</h3>
		{#if after && timeFor(move)}<p class="detail__time">{timeFor(move)}</p>{/if}
	</div>
	{#if after}
		<div class="detail__change">
			<div>
				<span>Today</span>
				<b>{signedUsd(now.cashFlow)}</b>
			</div>
			<i aria-hidden="true">→</i>
			<div class="detail__after" class:detail__after--up={better}>
				<span>{after.sold ? 'After you sell' : 'After'}</span>
				<b>{after.sold ? '$0' : signedUsd(after.cashFlow)}</b>
			</div>
			<small>cash flow a month</small>
		</div>
		<dl>
			{#each rows as row (row.label)}
				<div>
					<dt>{row.label}</dt>
					<dd>
						{#if row.was && row.was !== row.now}<s>{row.was}</s>{/if}
						{row.now}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
	<p>{move.why}</p>
	{#if move.extra === 'ways'}<RentWays {house} {area} best={move.way} />{/if}
	{#if move.extra === 'unitRent'}
		{#key house.id}<UnitRent {house} onsave={onunitrent} />{/key}
	{/if}
	{#if move.apply || advisor || featureOn('consult')}
		<div class="detail__actions">
			{#if move.apply}<PlanButton {move} {plan} {ontoggle} />{/if}
			{#if advisor}
				<Button variant="outline" size="compact" href={advisor.href} target="_blank" rel="noopener">
					Talk to {advisor.company}
				</Button>
			{/if}
			{#if featureOn('consult')}
				<Button variant="link" href={consultLink(house.id)}>Talk to a professional</Button>
			{/if}
		</div>
	{/if}
	{#if advisor?.fine}<small>{advisor.fine}</small>{/if}
	<MathRows rows={move.rows} note={move.note} />
</section>

<style>
	.detail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	h3 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		text-wrap: balance;
	}
	p,
	dl,
	dd {
		margin: 0;
	}
	.detail__time,
	.detail__change span,
	small,
	dt,
	s,
	i {
		color: var(--rt-ink-2);
	}
	.detail__change {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--rt-space-1) var(--rt-space-4);
		font-variant-numeric: tabular-nums;
	}
	.detail__change span,
	.detail__change small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.detail__change small {
		flex-basis: 100%;
	}
	.detail__change b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.detail__change .detail__after b {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
	}
	.detail__change .detail__after--up b {
		color: var(--rt-up);
	}
	i {
		font-style: normal;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		border-top: 1px solid var(--rt-line);
	}
	dd {
		text-align: right;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	s {
		font-weight: var(--rt-weight-regular);
	}
	.detail__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	@media (max-width: 767px) {
		.detail {
			padding: var(--rt-space-4);
		}
	}
</style>

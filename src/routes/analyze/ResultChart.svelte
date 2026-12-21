<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import BreakdownBars from './BreakdownBars.svelte';
	import StrategyChart from './StrategyChart.svelte';

	let {
		ready = false,
		missing = [],
		bars = [],
		mode = 'rent',
		facts = null,
		pick = null,
		pickLocked = false,
		freeLooks = 3,
		onunlock = () => {},
		units = [],
		banner = null,
		series = [],
		years = 10,
		horizons = [],
		onhorizon = () => {},
		selected = $bindable([]),
		loading = false,
		error = '',
		focus = '',
		figure,
		tools,
		beside
	} = $props();

	let view = $state('bars');

	const hasBars = $derived(bars.length > 0);
	const hasLines = $derived(series.some((s) => s.works !== null) || loading || !!error);
	const shown = $derived(
		!ready
			? 'empty'
			: view === 'lines' && hasLines
				? 'lines'
				: hasBars
					? 'bars'
					: hasLines
						? 'lines'
						: 'empty'
	);
	const canSwitch = $derived(ready && hasBars && hasLines);
	const waitingFor = $derived(
		missing.length > 2
			? `${missing.slice(0, 2).join(', ')} and ${missing.length - 2} more`
			: missing.join(' and ')
	);
	const pickPeak = $derived(
		pick ? Math.max(...pick.rows.map((row) => Math.abs(row.cashFlow)), 1) : 1
	);
</script>

<div class="result-chart">
	{#if ready && banner}
		<div class="result-chart__banner" class:result-chart__banner--bad={!banner.good} role="status">
			<span class="result-chart__banner-mark" aria-hidden="true">
				<Icon name={banner.good ? 'check' : 'x'} size={24} stroke={2.6} />
			</span>
			<span class="result-chart__banner-text">
				<b>{banner.headline}</b>
				{#if banner.detail}<span>{banner.detail}</span>{/if}
			</span>
		</div>
	{/if}

	{#if ready}<div class="result-chart__figure">{@render figure?.()}</div>{/if}

	<div class="result-chart__stage">
		{#if shown === 'empty'}
			<div class="result-chart__empty" role="status">
				<Icon name="chart" size={20} />
				<span>
					{waitingFor ? `Add ${waitingFor} to see the chart` : 'Add your numbers to see the chart'}
				</span>
			</div>
		{:else if shown === 'bars'}
			<BreakdownBars {bars} {units} {mode} {facts} />
		{:else}
			<StrategyChart
				{series}
				{years}
				{horizons}
				{onhorizon}
				bind:selected
				{loading}
				{error}
				{focus}
			/>
		{/if}
	</div>

	{#if ready && tools}
		<div class="result-chart__tools">{@render tools()}</div>
	{/if}

	{#if ready && pick}
		<div
			class="result-chart__pick"
			class:result-chart__pick--locked={pickLocked}
			role="group"
			aria-label="Best way to rent it"
		>
			<span class="result-chart__pick-head">Best way to rent it</span>
			{#if pickLocked}
				<div class="result-chart__lock">
					<Icon name="lock" size={20} />
					<span>
						<b>You’ve used your {freeLooks} free looks.</b>
						See the best way to rent every deal with RealTalk Plus.
					</span>
					<Button variant="primary" size="compact" onclick={onunlock}>See RealTalk Plus</Button>
				</div>
			{/if}
			{#each pick.rows as row (row.key)}
				{@const best = row.key === pick.best.key}
				<div class="result-chart__pick-row" class:result-chart__pick-row--best={best}>
					<span class="result-chart__pick-name">
						{row.name}
						{#if best}
							<span class="result-chart__best"
								><Icon name="star" size={12} weight="fill" />Best</span
							>
						{/if}
					</span>
					<span class="result-chart__pick-value">
						{formatValue(row.cashFlow, 'money')}/mo · {formatValue(row.cashOnCash, 'percent')} cash-on-cash
					</span>
					<span class="result-chart__pick-track">
						<span
							class="result-chart__pick-bar"
							class:result-chart__pick-bar--loss={row.cashFlow < 0}
							style:width="{Math.max((Math.abs(row.cashFlow) / pickPeak) * 100, 2)}%"
						></span>
					</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if canSwitch || (ready && beside)}
		<div class="result-chart__switch-row">
			{#if canSwitch}
				<div class="result-chart__switch">
					<SegmentedControl
						size="small"
						label="Chart style"
						options={[
							{ id: 'bars', label: 'Breakdown' },
							{ id: 'lines', label: 'Over time' }
						]}
						active={shown}
						onchange={(next) => (view = next)}
					/>
				</div>
			{/if}
			{#if ready && beside}{@render beside()}{/if}
		</div>
	{/if}
</div>

<style>
	.result-chart {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		font-variant-numeric: tabular-nums;
	}
	.result-chart__figure {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.result-chart__banner {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-up) 14%, transparent);
		color: var(--rt-ink);
	}
	.result-chart__banner--bad {
		background: color-mix(in srgb, var(--rt-error) 14%, transparent);
	}
	.result-chart__banner-mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-up);
		color: var(--rt-on-cta);
	}
	.result-chart__banner--bad .result-chart__banner-mark {
		background: var(--rt-error);
	}
	.result-chart__banner-text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.result-chart__banner-text b {
		font-size: var(--rt-title-size, var(--rt-body-size));
		line-height: var(--rt-title-line, var(--rt-body-line));
		font-weight: 600;
		color: var(--rt-up);
	}
	.result-chart__banner--bad .result-chart__banner-text b {
		color: var(--rt-error);
	}
	.result-chart__banner-text span {
		color: var(--rt-ink-2);
	}
	.result-chart__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		min-height: 14rem;
		border-radius: 1rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: center;
	}
	.result-chart__pick {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.result-chart__pick-head {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.result-chart__pick-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--rt-space-1) var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.result-chart__pick-name {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-ink);
		font-weight: 600;
	}
	.result-chart__pick-value {
		color: var(--rt-ink-2);
		text-align: right;
		white-space: nowrap;
	}
	.result-chart__best {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		padding: 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-up) 14%, transparent);
		color: var(--rt-up);
		font-weight: 600;
	}
	.result-chart__pick-track {
		grid-column: 1 / -1;
		height: var(--rt-space-3);
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.result-chart__pick-bar {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 22%, transparent);
		transition: width var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.result-chart__pick-row--best .result-chart__pick-bar {
		background: var(--rt-up);
	}
	.result-chart__pick-bar--loss {
		background: var(--rt-error);
	}
	.result-chart__switch-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
	.result-chart__switch {
		flex: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.result-chart__pick-bar {
			transition: none;
		}
	}
	.result-chart__pick--locked {
		position: relative;
	}
	.result-chart__pick--locked .result-chart__pick-row {
		filter: blur(6px);
		user-select: none;
		pointer-events: none;
	}
	.result-chart__lock {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2) var(--rt-space-3);
		padding: var(--rt-space-3);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.result-chart__lock span {
		flex: 1;
		min-width: 12rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>

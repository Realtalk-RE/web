<script>
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Gauge from '#lib/components/Gauge/Gauge.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import LineStat from '#lib/components/LineStat/LineStat.svelte';
	import OddsBars from '#lib/components/OddsBars/OddsBars.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Slider from '#lib/components/Slider/Slider.svelte';
	import ViewTabs from '#lib/components/ViewTabs/ViewTabs.svelte';
	import { monthlyPayment } from '#lib/components/Calculator/cashFlow.js';
	import MacroHead from '#lib/macro/MacroHead.svelte';
	import { fedMeetings, oddsTrend, todaysRate } from '#lib/macro/macro.js';

	const RANGES = [
		{ id: '3m', label: '3M' },
		{ id: '1y', label: '1Y' }
	];
	const QUARTER_POINT = 0.25;

	const meetings = fedMeetings();
	let picked = $state(meetings[0]?.id ?? '');
	let range = $state('1y');
	let loan = $state(300000);

	const meeting = $derived(meetings.find(({ id }) => id === picked));
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const today = $derived(monthlyPayment(loan, todaysRate));
	const saved = $derived(today - monthlyPayment(loan, todaysRate - QUARTER_POINT));
</script>

<section class="fed">
	<MacroHead
		title="Fed rates"
		intro="The Fed sets what banks pay to borrow. Mortgage rates often follow."
	/>
	{#if meeting}
		<ViewTabs
			options={meetings}
			active={picked}
			onchange={(next) => (picked = next)}
			label="Fed meetings"
		/>
		<div class="fed__call">
			<div>
				<p>{meeting.date} · {meeting.away}</p>
				<h2 class="rt-h2">{meeting.likely.word} <Icon name={meeting.likely.icon} size={40} /></h2>
				<p>is what most people expect</p>
			</div>
			<Gauge value={meeting.likely.percent} size="large" label={meeting.likely.label} />
		</div>
		<OddsBars rows={meeting.odds} />
	{:else}
		<EmptyState
			icon="bank"
			title="No odds yet"
			note="Odds for the next Fed meeting will show here."
		/>
	{/if}
</section>

<section class="loan">
	<SectionHead title="What it means for you" />
	<div class="loan__row"><span>Your loan</span><b>{money(loan)}</b></div>
	<Slider bind:value={loan} min={50000} max={900000} step={5000} label="Your loan" format={money} />
	<p aria-live="polite">
		You’d pay <b>{money(today)}</b> a month today. If rates fell a quarter point, you’d pay
		<b class="loan__less">{money(saved)} less</b>.
	</p>
</section>

{#if meeting}
	<section class="moved">
		<SectionHead title="How it has moved">
			{#snippet action()}
				<ViewTabs
					options={RANGES}
					active={range}
					onchange={(next) => (range = next)}
					label="Time range"
				/>
			{/snippet}
		</SectionHead>
		<LineStat {...oddsTrend(meeting, range)} size="large" />
	</section>
{/if}

<style>
	.fed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.fed__call {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding-block: var(--rt-space-2);
	}
	h2,
	p {
		margin: 0;
	}
	.fed__call p {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
	}
	.loan,
	.moved {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.loan__row {
		display: flex;
		justify-content: space-between;
	}
	.loan__less {
		color: var(--rt-up);
	}
</style>

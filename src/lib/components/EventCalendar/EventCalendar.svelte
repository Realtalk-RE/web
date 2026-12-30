<script>
	import Icon from '../Icon/Icon.svelte';
	import { addDays, addMonths, longDay, monthOf } from '../Calendar/dates.js';

	let {
		month,
		today = '',
		events = {},
		selected = '',
		label = 'Event calendar',
		onmonth,
		onpick,
		children
	} = $props();

	const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
	const DAYS_SHOWN = 42;

	const shown = $derived(monthOf(month));
	const name = $derived(shown.name.split(' '));
	const firstDay = $derived(addDays(shown.days[0], -shown.lead));
	const days = $derived(Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(firstDay, i)));

	function describe(day, { count, going }) {
		const events = `${count} ${count === 1 ? 'event' : 'events'}`;
		return [longDay(day), events, going ? 'you’re going' : ''].filter(Boolean).join(', ');
	}
</script>

<section class="rt-event-calendar" aria-label={label}>
	<header class="rt-event-calendar__head">
		<h2 class="rt-event-calendar__name" aria-live="polite">
			{name[0]} <span>{name[1]}</span>
		</h2>
		<button type="button" aria-label="Previous month" onclick={() => onmonth?.(addMonths(month, -1))}>
			<Icon name="chevron-left" size={20} />
		</button>
		<button type="button" aria-label="This month" onclick={() => onmonth?.(today.slice(0, 7))}>
			<span class="rt-event-calendar__now"></span>
		</button>
		<button type="button" aria-label="Next month" onclick={() => onmonth?.(addMonths(month, 1))}>
			<Icon name="chevron-right" size={20} />
		</button>
	</header>

	<div class="rt-event-calendar__grid">
		{#each WEEKDAYS as weekday, i (i)}
			<span
				class="rt-event-calendar__weekday"
				class:rt-event-calendar__weekday--end={i === 0 || i === 6}
				aria-hidden="true">{weekday}</span
			>
		{/each}
		{#each days as day (day)}
			{@const found = events[day]}
			<svelte:element
				this={found ? 'button' : 'span'}
				type={found ? 'button' : undefined}
				role={found ? 'button' : undefined}
				class="rt-event-calendar__day"
				class:rt-event-calendar__day--outside={!day.startsWith(month)}
				class:rt-event-calendar__day--today={day === today}
				aria-current={day === today ? 'date' : undefined}
				aria-label={found ? describe(day, found) : undefined}
				aria-pressed={found ? day === selected : undefined}
				onclick={found ? () => onpick?.(day) : undefined}
			>
				{Number(day.slice(8))}
				{#if found?.going}<span class="rt-event-calendar__dot"></span>{/if}
			</svelte:element>
		{/each}
	</div>

	{@render children?.()}
</section>

<style>
	.rt-event-calendar {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-variant-numeric: tabular-nums;
	}
	.rt-event-calendar__head {
		display: flex;
		align-items: center;
	}
	.rt-event-calendar__name {
		flex: 1;
		min-width: 0;
		margin: 0 0 0 var(--rt-space-2);
		font-size: var(--rt-h6-size);
		line-height: var(--rt-h6-line);
		font-weight: 600;
		letter-spacing: var(--rt-h6-tracking);
	}
	.rt-event-calendar__name span {
		color: var(--rt-ink-2);
		font-weight: 400;
	}

	.rt-event-calendar button {
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.rt-event-calendar button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-event-calendar__head button {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 50%;
		color: var(--rt-ink-2);
	}
	.rt-event-calendar__now {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: currentColor;
	}

	.rt-event-calendar__grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		justify-items: center;
	}
	.rt-event-calendar__weekday {
		padding-bottom: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.rt-event-calendar__weekday--end {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.rt-event-calendar .rt-event-calendar__day {
		position: relative;
		display: grid;
		place-items: center;
		width: 2.5rem;
		max-width: 100%;
		height: 2.5rem;
		padding: 0;
		border-radius: 50%;
		color: var(--rt-ink-2);
		transition: background-color var(--rt-motion-press) ease-out;
	}
	.rt-event-calendar button.rt-event-calendar__day {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-event-calendar .rt-event-calendar__day--outside {
		opacity: 0.6;
	}
	.rt-event-calendar .rt-event-calendar__day--today {
		color: var(--rt-blue-text);
		font-weight: 600;
		opacity: 1;
	}
	@media (hover: hover) {
		.rt-event-calendar button:hover {
			background: var(--rt-wash);
		}
	}
	.rt-event-calendar button.rt-event-calendar__day[aria-pressed='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.rt-event-calendar__dot {
		position: absolute;
		bottom: 0.25rem;
		width: 0.25rem;
		height: 0.25rem;
		border-radius: 50%;
		background: var(--rt-blue);
	}
</style>

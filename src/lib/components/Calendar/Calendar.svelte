<script module>
	export const calendarModes = [
		{ id: 'dates', label: 'Dates' },
		{ id: 'flexible', label: 'Flexible' }
	];

	export const calendarSlack = [
		{ id: 'exact', label: 'Exact dates' },
		{ id: '1', label: '± 1 day' },
		{ id: '3', label: '± 3 days' },
		{ id: '7', label: '± 7 days' }
	];
</script>

<script>
	import { tick, untrack } from 'svelte';
	import Icon from '../Icon/Icon.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import { addDays, addMonths, longDay, monthOf, pickDay, shortDay, toKey } from './dates.js';

	let {
		start = $bindable(''),
		end = $bindable(''),
		mode = $bindable('dates'),
		slack = $bindable('exact'),
		today = toKey(new Date()),
		min = today,
		label = 'Choose dates',
		onchange
	} = $props();

	const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
	const ARROWS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

	let root = $state();
	let view = $state(untrack(() => (start || today).slice(0, 7)));
	let cursor = $state(untrack(() => start || today));

	const months = $derived([monthOf(view), monthOf(addMonths(view, 1))]);
	const atFirstMonth = $derived(!!min && view <= min.slice(0, 7));
	const summary = $derived(
		start && end
			? `${shortDay(start)} – ${shortDay(end)}`
			: start
				? `${shortDay(start)} – pick an end date`
				: 'Pick a start date'
	);

	function tabStop(month) {
		if (month.days.includes(cursor) && cursor >= min) return cursor;
		return month.days.find((day) => day >= min);
	}

	function pick(day) {
		({ start, end } = pickDay({ start, end }, day));
		cursor = day;
		onchange?.({ start, end });
	}

	async function moveFocus(event, day) {
		const step = ARROWS[event.key];
		if (!step) return;
		event.preventDefault();
		const next = addDays(day, step);
		if (next < min) return;
		cursor = next;
		await tick();
		const button = () => root.querySelector(`[data-day="${next}"]`);
		if (!button()?.offsetParent) {
			view = next.slice(0, 7);
			await tick();
		}
		button()?.focus();
	}
</script>

<div class="rt-calendar" role="group" aria-label={label} bind:this={root}>
	<div class="rt-calendar__mode">
		<SegmentedControl
			label="Date mode"
			options={calendarModes}
			active={mode}
			onchange={(id) => (mode = id)}
		/>
	</div>

	<div class="rt-calendar__months">
		{#each months as month, i (month.key)}
			<div class="rt-calendar__month" class:rt-calendar__month--second={i === 1}>
				<div class="rt-calendar__head">
					<button
						type="button"
						class="rt-calendar__nav rt-calendar__nav--previous"
						aria-label="Previous month"
						disabled={atFirstMonth}
						onclick={() => (view = addMonths(view, -1))}
					>
						<Icon name="chevron-left" size={20} />
					</button>
					<span class="rt-calendar__name" aria-live="polite">{month.name}</span>
					<button
						type="button"
						class="rt-calendar__nav rt-calendar__nav--next"
						aria-label="Next month"
						onclick={() => (view = addMonths(view, 1))}
					>
						<Icon name="chevron-right" size={20} />
					</button>
				</div>
				<div class="rt-calendar__grid">
					{#each WEEKDAYS as weekday, d (d)}
						<span class="rt-calendar__weekday" aria-hidden="true">{weekday}</span>
					{/each}
					{#each month.days as day, d (day)}
						{@const isEnd = day === start || day === end}
						<div
							class="rt-calendar__cell"
							class:rt-calendar__cell--between={start && end && day > start && day < end}
							class:rt-calendar__cell--start={end && day === start}
							class:rt-calendar__cell--end={end && day === end}
							style:grid-column-start={d === 0 ? month.lead + 1 : undefined}
						>
							<button
								type="button"
								class="rt-calendar__day"
								data-day={day}
								aria-label={longDay(day)}
								aria-pressed={isEnd}
								aria-current={day === today ? 'date' : undefined}
								disabled={day < min}
								tabindex={day === tabStop(month) ? 0 : -1}
								onclick={() => pick(day)}
								onkeydown={(event) => moveFocus(event, day)}
							>
								{d + 1}
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<div class="rt-calendar__foot">
		{#each calendarSlack as option (option.id)}
			<button
				type="button"
				class="rt-calendar__slack"
				aria-pressed={option.id === slack}
				onclick={() => (slack = option.id)}
			>
				{option.label}
			</button>
		{/each}
		<span class="rt-calendar__summary" aria-live="polite">{summary}</span>
	</div>
</div>

<style>
	.rt-calendar {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-calendar__mode {
		align-self: center;
		width: 22.5rem;
		max-width: 100%;
	}

	.rt-calendar__months {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-8);
	}

	.rt-calendar__month {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}

	.rt-calendar__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.rt-calendar__name {
		font-weight: 600;
	}

	.rt-calendar button {
		border: 0;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		cursor: pointer;
	}
	.rt-calendar button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-calendar button:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-calendar .rt-calendar__nav {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border-radius: 50%;
		background: none;
	}
	.rt-calendar__month--second .rt-calendar__nav--previous,
	.rt-calendar__month:not(.rt-calendar__month--second) .rt-calendar__nav--next {
		visibility: hidden;
	}

	.rt-calendar__grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		row-gap: var(--rt-space-1);
	}

	.rt-calendar__weekday {
		display: grid;
		place-items: center;
		height: 2rem;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-calendar__cell {
		display: grid;
		place-items: center;
	}
	.rt-calendar__cell--between {
		background: var(--rt-wash);
	}
	.rt-calendar__cell--start {
		background: linear-gradient(to right, transparent 50%, var(--rt-wash) 50%);
	}
	.rt-calendar__cell--end {
		background: linear-gradient(to left, transparent 50%, var(--rt-wash) 50%);
	}

	.rt-calendar .rt-calendar__day {
		width: min(3rem, 100%);
		aspect-ratio: 1;
		padding: 0;
		border-radius: 50%;
		background: none;
		font-weight: 600;
		transition: background-color var(--rt-motion-press) ease-out;
	}
	@media (hover: hover) {
		.rt-calendar .rt-calendar__nav:hover:not(:disabled),
		.rt-calendar .rt-calendar__day:hover:not(:disabled, [aria-pressed='true']) {
			background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		}
	}
	.rt-calendar .rt-calendar__day[aria-pressed='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-calendar__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}

	.rt-calendar .rt-calendar__slack {
		height: 2.25rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-button);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.rt-calendar .rt-calendar__slack[aria-pressed='true'] {
		background: var(--rt-wash);
		box-shadow: none;
	}

	.rt-calendar__summary {
		margin-left: auto;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	@container (max-width: 42rem) {
		.rt-calendar__months {
			grid-template-columns: minmax(0, 1fr);
		}
		.rt-calendar__month--second {
			display: none;
		}
		.rt-calendar .rt-calendar__month:not(.rt-calendar__month--second) .rt-calendar__nav--next {
			visibility: visible;
		}
		.rt-calendar__summary {
			width: 100%;
			margin-left: 0;
		}
	}
	@media (max-width: 767px) {
		.rt-calendar {
			padding: var(--rt-space-4);
		}
	}
</style>

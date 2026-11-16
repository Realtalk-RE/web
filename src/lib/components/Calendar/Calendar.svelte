<script>
	import Icon from '../Icon/Icon.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	/**
	 * RealTalk Calendar — canvas artboard 03 "Calendar · one piece". Two months on one Lift
	 * card: a Dates / Flexible switch, 48px day circles, a Wash band through the range (half a
	 * cell at each end), Ink dots on the chosen days, then flexibility pills and the range.
	 * Presentational: the caller computes the cells and owns the state.
	 *
	 * months: [{ label, weekdays: string[7], weeks: (cell|null)[][] }]
	 * cell: { key, day, state, label? } — state: 'default' | 'disabled' (past) | 'range' |
	 *   'start' | 'end' (range ends, with a band toward the range) | 'edge' (a lone pick)
	 */
	let {
		months = [],
		mode = $bindable('dates'), // 'dates' | 'flexible'
		quickRanges = [],
		activeQuickRange = '',
		rangeLabel = '',
		canGoBack = false,
		onday,
		onquickrange,
		onprev,
		onnext
	} = $props();

	const modeOptions = [
		{ id: 'dates', label: 'Dates' },
		{ id: 'flexible', label: 'Flexible' }
	];
</script>

<div class="rt-calendar">
	<div class="rt-calendar__mode">
		<SegmentedControl
			label="Date mode"
			options={modeOptions}
			active={mode}
			onchange={(id) => (mode = id)}
		/>
	</div>

	<div class="rt-calendar__months">
		{#each months as month, mi (month.label)}
			<div class="rt-calendar__month">
				<div class="rt-calendar__month-header">
					<button
						type="button"
						class="rt-calendar__nav"
						class:rt-calendar__nav--hidden={mi !== 0}
						onclick={onprev}
						disabled={!canGoBack}
						aria-label="Previous month"
					>
						<Icon name="chevron-left" size={18} />
					</button>
					<span class="rt-calendar__month-label">{month.label}</span>
					<button
						type="button"
						class="rt-calendar__nav"
						class:rt-calendar__nav--hidden={mi !== months.length - 1}
						onclick={onnext}
						aria-label="Next month"
					>
						<Icon name="chevron-right" size={18} />
					</button>
				</div>
				<div class="rt-calendar__grid">
					{#each month.weekdays as weekday, wdi (wdi)}
						<span class="rt-calendar__weekday">{weekday}</span>
					{/each}
					{#each month.weeks.flat() as cell, ci (ci)}
						<div class="rt-calendar__cell rt-calendar__cell--{cell?.state ?? 'empty'}">
							{#if cell}
								<button
									type="button"
									class="rt-calendar__day"
									disabled={cell.state === 'disabled'}
									aria-pressed={['start', 'end', 'edge'].includes(cell.state)}
									aria-label={cell.label}
									onclick={() => onday?.(cell.key)}
								>
									{cell.day}
								</button>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<div class="rt-calendar__footer">
		{#each quickRanges as range (range.id)}
			<button
				type="button"
				class="rt-calendar__quick-range"
				aria-pressed={range.id === activeQuickRange}
				onclick={() => onquickrange?.(range.id)}
			>
				{range.label}
			</button>
		{/each}
		{#if rangeLabel}<span class="rt-calendar__range-label">{rangeLabel}</span>{/if}
	</div>
</div>

<style>
	.rt-calendar {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 2rem 2.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	@media (max-width: 40rem) {
		.rt-calendar {
			padding: 1.5rem 1rem;
		}
	}

	.rt-calendar__mode {
		align-self: center;
		width: 22.5rem;
		max-width: 100%;
	}

	.rt-calendar__months {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		gap: 4rem;
	}
	.rt-calendar__month {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rt-calendar__month-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 2.75rem;
	}
	.rt-calendar__month-label {
		font-weight: 600;
	}
	.rt-calendar__nav {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: none;
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-calendar__nav:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.rt-calendar__nav--hidden {
		visibility: hidden;
	}

	.rt-calendar__grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		row-gap: 0.25rem;
	}
	.rt-calendar__weekday {
		height: 2rem;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-calendar__cell {
		height: 3rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-calendar__cell--range {
		background: var(--rt-wash);
	}
	.rt-calendar__cell--start {
		background: linear-gradient(to right, transparent 50%, var(--rt-wash) 50%);
	}
	.rt-calendar__cell--end {
		background: linear-gradient(to left, transparent 50%, var(--rt-wash) 50%);
	}

	.rt-calendar__day {
		width: 3rem;
		height: 3rem;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-calendar__day:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.rt-calendar__cell--start .rt-calendar__day,
	.rt-calendar__cell--end .rt-calendar__day,
	.rt-calendar__cell--edge .rt-calendar__day {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.rt-calendar__day:focus-visible,
	.rt-calendar__nav:focus-visible,
	.rt-calendar__quick-range:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-calendar__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-calendar__quick-range {
		height: 2.75rem;
		padding: 0 1.25rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}
	.rt-calendar__quick-range[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}
	.rt-calendar__range-label {
		margin-left: auto;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

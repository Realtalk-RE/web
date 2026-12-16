<script>
	import Button from '../Button/Button.svelte';
	import CalcBars from '../CalcBars/CalcBars.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { formatValue } from './calculators.js';

	let {
		summary,
		ready = true,
		missing = 0,
		actionLabel = '',
		actionDisabled = false,
		onaction
	} = $props();

	const EVEN_BAND = 25;

	let open = $state(false);

	const money = $derived(summary.format === 'money');
	const mood = $derived.by(() => {
		if (!ready) return 'waiting';
		if (!money) return summary.up ? 'gain' : 'neutral';
		if (Math.abs(summary.value) < EVEN_BAND) return 'even';
		return summary.value > 0 ? 'gain' : 'loss';
	});
	const figure = $derived(
		`${money && summary.value >= EVEN_BAND ? '+' : ''}${formatValue(summary.value, summary.format)}${summary.per ?? ''}`
	);
	const sentence = $derived.by(() => {
		if (mood === 'waiting')
			return missing === 1 ? 'Add 1 more number to see the result' : `Add ${missing} more numbers to see the result`;
		if (!money) return summary.note;
		if (mood === 'gain') return 'This deal makes money';
		if (mood === 'loss') return 'This deal loses money';
		return 'Roughly breaks even';
	});
	const bars = $derived((summary.rows ?? []).filter((row) => typeof row.amount === 'number'));
</script>

<div class="rt-calc-bar rt-calc-bar--{mood}">
	{#if open && bars.length}
		<div class="rt-calc-bar__breakdown">
			<CalcBars title={summary.label} result={figure} up={summary.up} rows={bars} />
		</div>
	{/if}
	<div class="rt-calc-bar__main">
		<div class="rt-calc-bar__verdict">
			<span class="rt-calc-bar__figure" aria-live="polite" aria-label={ready ? figure : undefined}>
				{#if mood === 'waiting'}
					<span class="rt-calc-bar__dash" aria-hidden="true">—</span>
				{:else}
					{#key mood}
						<span class="rt-calc-bar__icon" aria-hidden="true">
							{#if mood === 'gain'}<Icon name="trend-up" size={24} stroke={2.4} />
							{:else if mood === 'loss'}<Icon name="trend-down" size={24} stroke={2.4} />{/if}
						</span>
					{/key}
					<span class="rt-calc-bar__digits" aria-hidden="true">
						{#each [...figure] as ch, i (i)}{#key ch}<span class="rt-calc-bar__digit">{ch}</span>{/key}{/each}
					</span>
				{/if}
				{#if bars.length && ready}
					<button
						type="button"
						class="rt-calc-bar__chevron"
						class:rt-calc-bar__chevron--open={open}
						aria-expanded={open}
						aria-label="Where the number comes from"
						onclick={() => (open = !open)}
					>
						<Icon name="chevron-down" size={20} />
					</button>
				{/if}
			</span>
			<span class="rt-calc-bar__sentence">{sentence}</span>
		</div>
		{#if actionLabel}
			<Button variant="primary" disabled={actionDisabled} onclick={onaction}>{actionLabel}</Button>
		{/if}
	</div>
</div>

<style>
	.rt-calc-bar {
		position: sticky;
		bottom: 1rem;
		z-index: calc(var(--rt-z-raised) + 1);
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem;
		border-radius: 1.75rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow:
			0 0 0 1px rgba(10, 10, 10, 0.04),
			0 2px 6px rgba(10, 10, 10, 0.04),
			0 12px 32px rgba(10, 10, 10, 0.1);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		animation: rt-calc-bar-in var(--rt-motion-slow) var(--rt-motion-ease) both;
	}

	.rt-calc-bar__breakdown {
		animation: rt-calc-bar-open var(--rt-motion) var(--rt-motion-ease) both;
	}

	.rt-calc-bar__main {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.rt-calc-bar__verdict {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.rt-calc-bar__figure {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
		transition: color var(--rt-motion) ease-out;
	}
	.rt-calc-bar--gain .rt-calc-bar__figure {
		color: var(--rt-up);
	}
	.rt-calc-bar--waiting .rt-calc-bar__figure {
		color: var(--rt-ink-2);
	}

	.rt-calc-bar__icon {
		display: inline-flex;
		animation: rt-calc-bar-pop var(--rt-motion-slow) var(--rt-motion-ease) both;
	}

	.rt-calc-bar__digits {
		display: inline-flex;
	}
	.rt-calc-bar__digit {
		display: inline-block;
		animation: rt-calc-bar-roll var(--rt-motion) var(--rt-motion-ease) both;
	}

	.rt-calc-bar__chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		cursor: pointer;
		transition: transform var(--rt-motion) var(--rt-motion-ease);
	}
	.rt-calc-bar__chevron--open {
		transform: rotate(180deg);
	}
	.rt-calc-bar__chevron:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-calc-bar__sentence {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-calc-bar :global(.rt-button) {
		flex: none;
	}

	@keyframes rt-calc-bar-in {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@keyframes rt-calc-bar-open {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}
	@keyframes rt-calc-bar-roll {
		from {
			opacity: 0;
			transform: translateY(45%);
		}
	}
	@keyframes rt-calc-bar-pop {
		from {
			opacity: 0;
			transform: scale(0.4) rotate(-20deg);
		}
	}

	@media (max-width: 40rem) {
		.rt-calc-bar {
			bottom: calc(var(--rt-space-8) + var(--rt-space-5));
		}
		.rt-calc-bar__figure {
			font-size: var(--rt-title-size);
			line-height: var(--rt-title-line);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-calc-bar,
		.rt-calc-bar__breakdown,
		.rt-calc-bar__icon,
		.rt-calc-bar__digit {
			animation: none;
		}
		.rt-calc-bar__chevron,
		.rt-calc-bar__figure {
			transition: none;
		}
	}
</style>

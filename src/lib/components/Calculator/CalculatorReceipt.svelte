<script>
	import Logo from '../Logo/Logo.svelte';
	import Tag from '../Tag/Tag.svelte';
	import { formatValue } from './calculators.js';

	let {
		receipt,
		summary,
		title = 'Receipt',
		place = '',
		date = '',
		run = '',
		pending = [],
		heading = 'Total',
		locked = false,
		sourcesLabel = 'Sources',
		sourcesHref = '#',
		foot = 'Every number has a source and a date.'
	} = $props();

	const BAR_COUNT = 34;

	const waiting = (needs) => needs.some((key) => pending.includes(key));
	const signed = (l) => {
		const amount = formatValue(Math.abs(l.amount), 'money');
		if (l.kind === 'in') return `+${amount}`;
		if (l.kind === 'out') return `−${amount}`;
		return amount;
	};

	const groups = $derived(
		receipt.groups.map((g) => ({
			label: g.label,
			lines: g.lines.map((l) => {
				const open = waiting(l.needs);
				return {
					label: open ? l.label.replace(/\d[\d.,]*%/g, '—') : l.label,
					value: open ? '—' : signed(l),
					estimated: !open && l.estimated,
					open
				};
			})
		}))
	);

	const left = $derived(pending.length);
	const total = $derived.by(() => {
		if (left) return '—';
		const text = formatValue(summary.value, summary.format);
		return summary.format === 'money' && summary.up && summary.value > 0 ? `+${text}` : text;
	});
	const totalNote = $derived(receipt.totalNote ?? summary.per ?? '');
	const under = $derived(
		left
			? `Answer ${left} more to print the total`
			: receipt.yearly != null
				? `${formatValue(receipt.yearly, 'money')} a year`
				: summary.note
	);

	const bars = $derived.by(() => {
		let seed = Math.abs(Math.round(summary.value * 7)) + 4021;
		return Array.from({ length: BAR_COUNT }, () => {
			seed = (seed * 9301 + 49297) % 233280;
			return { width: 1 + (seed % 3), gap: 2 + (seed % 4) };
		});
	});
</script>

<div class="rt-receipt">
	<article class="rt-receipt__paper" aria-label={title}>
		<div class="rt-receipt__top">
			<Logo kind="lockup" tone="paper" size={17} />
			{#if run}<span class="rt-receipt__meta">{run}</span>{/if}
		</div>

		<div class="rt-receipt__title">
			<b>{title}</b>
			{#if place || date}
				<span class="rt-receipt__meta">{[place, date].filter(Boolean).join(' · ')}</span>
			{/if}
		</div>

		{#if !locked}
			{#each groups as group (group.label)}
				<div class="rt-receipt__group">
					<span class="rt-receipt__group-label">{group.label}</span>
					{#each group.lines as l (l.label)}
						<div class="rt-receipt__line" class:rt-receipt__line--open={l.open}>
							<span class="rt-receipt__words">{l.label}</span>
							{#if l.estimated}<Tag kind="accent" label="Estimated" />{/if}
							<span class="rt-receipt__leader" aria-hidden="true"></span>
							<span class="rt-receipt__value">{l.value}</span>
						</div>
					{/each}
				</div>
			{/each}
		{/if}

		<div class="rt-receipt__total">
			<div class="rt-receipt__total-row">
				<span class="rt-receipt__total-words">
					<b>{left ? heading : summary.label}</b>
					{#if totalNote}<span class="rt-receipt__meta">{totalNote}</span>{/if}
				</span>
				<b
					class="rt-receipt__total-value"
					class:rt-receipt__total-value--up={!left && summary.up}
					class:rt-receipt__total-value--open={!!left}
					aria-live="polite">{total}</b
				>
			</div>
			<span class="rt-receipt__meta rt-receipt__under">{under}</span>
		</div>

		{#if receipt.ratios?.length && !locked}
			<div class="rt-receipt__ratios">
				{#each receipt.ratios as ratio (ratio.label)}
					<span class="rt-receipt__ratio">
						<span class="rt-receipt__meta">{ratio.label}</span>
						<b class:rt-receipt__ratio--up={!left && ratio.up}
							>{left ? '—' : formatValue(ratio.value, ratio.format)}</b
						>
					</span>
				{/each}
			</div>
		{/if}

		<div class="rt-receipt__foot">
			<div class="rt-receipt__code" class:rt-receipt__code--open={!!left} aria-hidden="true">
				{#each bars as bar, i (i)}
					<span style:width="{bar.width}px" style:margin-right="{bar.gap}px"></span>
				{/each}
			</div>
			<span class="rt-receipt__meta">
				{foot}
				{#if sourcesLabel}<a href={sourcesHref}>{sourcesLabel}</a>{/if}
			</span>
		</div>
	</article>
	<div class="rt-receipt__tear" aria-hidden="true"></div>
</div>

<style>
	.rt-receipt {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		overflow: visible;
		filter: drop-shadow(0 0.25rem 0.75rem color-mix(in oklab, var(--rt-ink) 14%, transparent));
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}

	.rt-receipt__paper {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: var(--rt-space-6) var(--rt-space-6) var(--rt-space-5);
		background: var(--rt-paper);
	}

	.rt-receipt__tear {
		height: 0.5rem;
		background:
			linear-gradient(135deg, var(--rt-paper) 50%, transparent 50%) 0 0 / 0.75rem 0.5rem repeat-x,
			linear-gradient(225deg, var(--rt-paper) 50%, transparent 50%) 0 0 / 0.75rem 0.5rem repeat-x;
	}

	.rt-receipt__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.rt-receipt__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-receipt__title {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
		text-align: center;
	}
	.rt-receipt__title b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-receipt__group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-top: var(--rt-space-4);
		border-top: 2px dashed var(--rt-line);
	}
	.rt-receipt__group-label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}

	.rt-receipt__line {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}
	.rt-receipt__line--open {
		color: var(--rt-ink-2);
	}
	.rt-receipt__words {
		flex: 0 1 auto;
		min-width: 0;
	}
	.rt-receipt__line :global(.rt-tag) {
		flex: none;
	}
	.rt-receipt__value {
		flex: none;
	}
	.rt-receipt__value {
		font-weight: 600;
	}
	.rt-receipt__leader {
		flex: 1;
		min-width: 0.75rem;
		border-bottom: 2px dotted var(--rt-line);
		transform: translateY(-0.25rem);
	}

	.rt-receipt__total {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding-top: 1rem;
		border-top: 2px solid var(--rt-ink);
	}
	.rt-receipt__total-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.rt-receipt__total-words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-receipt__total-words b {
		font-weight: 600;
	}
	.rt-receipt__total-value {
		font-size: calc(var(--rt-display-size) * 1.25);
		line-height: 1.1;
		font-weight: 600;
		letter-spacing: -0.03em;
		white-space: nowrap;
		color: var(--rt-ink);
	}
	.rt-receipt__total-value--up {
		color: var(--rt-up);
	}
	.rt-receipt__total-value--open {
		color: var(--rt-ink-2);
	}
	.rt-receipt__under {
		align-self: flex-end;
		text-align: right;
	}

	.rt-receipt__ratios {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
	.rt-receipt__ratio {
		display: flex;
		flex-direction: column;
		padding: 0.75rem var(--rt-space-4);
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-receipt__ratio b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-receipt__ratio--up {
		color: var(--rt-up);
	}

	.rt-receipt__foot {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding-top: var(--rt-space-4);
		border-top: 2px dashed var(--rt-line);
		text-align: center;
	}
	.rt-receipt__code {
		display: flex;
		height: 2.25rem;
		transition: opacity var(--rt-motion) ease-out;
	}
	.rt-receipt__code span {
		background: var(--rt-ink);
	}
	.rt-receipt__code--open {
		opacity: 0.25;
	}
	.rt-receipt__foot a {
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.rt-receipt__foot a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@container (max-width: 20rem) {
		.rt-receipt__paper {
			padding: var(--rt-space-5) 1rem 1rem;
		}
		.rt-receipt__line {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 0.75rem;
			row-gap: 0.25rem;
			align-items: baseline;
		}
		.rt-receipt__words {
			grid-column: 1;
		}
		.rt-receipt__value {
			grid-column: 2;
			grid-row: 1;
		}
		.rt-receipt__leader {
			display: none;
		}
		.rt-receipt__line :global(.rt-tag) {
			grid-column: 1;
			justify-self: start;
		}
		.rt-receipt__total-value {
			font-size: var(--rt-display-size);
		}
	}
</style>

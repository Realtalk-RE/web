<script>
	import { money } from '#lib/components/Calculator/cashFlow.js';

	let { flow, per = '' } = $props();

	const GAP = 1.5;
	const total = $derived(flow.in + flow.out || 1);
	const inShare = $derived((flow.in / total) * 100);
	const arc = (share) => `${Math.max(share - GAP, 0)} 100`;
</script>

<div class="ring">
	<svg
		viewBox="0 0 100 100"
		role="img"
		aria-label="Money in {money(flow.in)}{per}, money out {money(flow.out)}{per}"
	>
		<circle
			class="ring__in"
			cx="50"
			cy="50"
			r="47"
			pathLength="100"
			stroke-dasharray={arc(inShare)}
		/>
		<circle
			class="ring__out"
			cx="50"
			cy="50"
			r="47"
			pathLength="100"
			stroke-dasharray={arc(100 - inShare)}
			stroke-dashoffset={-inShare}
		/>
	</svg>
	<dl>
		<div>
			<dt><span class="ring__dot ring__dot--in" aria-hidden="true"></span>Total money in</dt>
			<dd>{money(flow.in)}{per}</dd>
		</div>
		<div>
			<dt><span class="ring__dot ring__dot--out" aria-hidden="true"></span>Total money out</dt>
			<dd>{money(flow.out)}{per}</dd>
		</div>
	</dl>
</div>

<style>
	.ring {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		font-variant-numeric: tabular-nums;
	}
	svg {
		flex: none;
		width: calc(var(--rt-space-8) * 1.4);
		rotate: -90deg;
	}
	circle {
		fill: none;
		stroke-width: 4;
		stroke-linecap: round;
	}
	.ring__in {
		stroke: var(--rt-up);
	}
	.ring__out {
		stroke: var(--rt-gold-3);
	}
	dl {
		display: grid;
		gap: var(--rt-space-4);
		margin: 0;
	}
	dt {
		white-space: nowrap;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
	}
	dd {
		margin: 0;
		padding-left: var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.ring__dot {
		flex: none;
		width: var(--rt-space-2);
		height: var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
	}
	.ring__dot--in {
		background: var(--rt-up);
	}
	.ring__dot--out {
		background: var(--rt-gold-3);
	}
</style>

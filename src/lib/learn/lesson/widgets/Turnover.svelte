<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, rent = 1800 } = $props();

	value.days ??= 45;
	value.repairs ??= 2500;

	const lostRent = $derived((rent / 30) * value.days);
	const cost = $derived(Math.round(lostRent + value.repairs));
	const share = $derived(Math.round((cost / (rent * 12)) * 100));

	$effect(() => {
		value.cost = cost;
	});
</script>

<Scene
	label="One turnover: empty days plus repairs, as a share of a year's rent."
	stats={[
		{ label: 'Lost rent', value: money(lostRent) },
		{ label: 'Turnover cost', value: money(cost), tone: cost <= 2000 ? 'up' : undefined },
		{ label: 'Share of the year’s rent', value: `${share}%` }
	]}
>
	<svg viewBox="0 0 320 120">
		{#each Array.from({ length: 12 }, (_, i) => i) as m (m)}
			{@const eaten = Math.min(1, Math.max(0, (cost - m * rent) / rent))}
			<g transform="translate({16 + m * 24} 30)">
				<rect width="20" height="50" rx="4" class="month" />
				<rect y={50 - eaten * 50} width="20" height={eaten * 50} rx="4" class="lost" />
			</g>
		{/each}
		<text x="16" y="100" class="tag" font-size="11">A year of rent, month by month</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Days empty"
				bind:value={value.days}
				min={0}
				max={90}
				step={5}
				format={(v) => `${v} days`}
			/>
			<Knob
				label="Turnover repairs"
				bind:value={value.repairs}
				min={500}
				max={5000}
				step={250}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.month {
		fill: var(--rt-up);
	}
	.lost {
		fill: var(--rt-gold-3);
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.lost {
			transition: none;
		}
	}
</style>

<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false, showTeam = false } = $props();

	value.leads ??= 30;
	value.touches ??= 1;
	value.team ??= 1;

	const rate = $derived(Math.min(0.5, 0.05 + 0.06 * (value.touches - 1)));
	const meetings = $derived(value.leads * rate * value.team);
	const closings = $derived(Math.round(meetings * 0.4 * 10) / 10);
	const stages = $derived([
		{ name: 'Leads', n: value.leads * value.team, w: 280 },
		{ name: 'Meetings', n: Math.round(meetings * 10) / 10, w: 180 },
		{ name: 'Closings', n: closings, w: 90 }
	]);

	$effect(() => {
		value.closings = closings;
	});
</script>

<Scene
	label="A sales funnel from leads to meetings to closings."
	stats={[
		{ label: 'Follow-up touches', value: `${value.touches}` },
		{ label: 'Meetings a month', value: `${Math.round(meetings * 10) / 10}` },
		{ label: 'Closings a month', value: `${closings}`, tone: closings >= 3 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 150">
		{#each stages as s, i (s.name)}
			<rect x={160 - s.w / 2} y={14 + i * 44} width={s.w} height="34" rx="8" class="stage s{i}" />
			<text x="160" y={36 + i * 44} text-anchor="middle" class="in" font-size="12"
				>{s.name}: {s.n}</text
			>
		{/each}
		{#each Array.from({ length: 6 }, (_, i) => i) as d (d)}
			<circle cx={110 + d * 20} cy="4" r="3" class="drop" style:animation-delay="{d * 180}ms" />
		{/each}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob label="New leads a month" bind:value={value.leads} min={10} max={100} step={5} />
			<Knob label="Follow-up touches per lead" bind:value={value.touches} min={1} max={8} />
			{#if showTeam}
				<Knob label="Agents on the team" bind:value={value.team} min={1} max={5} />
			{/if}
		{/if}
	{/snippet}
</Scene>

<style>
	.stage {
		transition:
			x var(--rt-motion-slow) var(--rt-motion-ease),
			width var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.s0 {
		fill: var(--rt-ink-2);
	}
	.s1 {
		fill: var(--rt-blue);
	}
	.s2 {
		fill: var(--rt-up);
	}
	.in {
		fill: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.drop {
		fill: var(--rt-gold-3);
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.drop {
			animation: fall var(--rt-motion-slow) ease-in infinite;
		}
	}
	@keyframes fall {
		10% {
			opacity: 1;
		}
		to {
			translate: 0 120px;
			opacity: 0;
		}
	}
</style>

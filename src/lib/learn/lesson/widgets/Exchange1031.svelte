<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.day ??= 20;

	const X0 = 24;
	const W = 272;
	const END = 200;
	const x = (d) => X0 + (d / END) * W;

	const status = $derived(
		value.day <= 45
			? 'Pick your replacement properties'
			: value.day <= 180
				? 'Close on what you picked'
				: 'Too late: the exchange fails'
	);

	$effect(() => {
		value.status = value.day <= 45 ? 'identify' : value.day <= 180 ? 'close' : 'late';
	});
</script>

<Scene
	label="A 1031 timeline: 45 days to identify replacement property, 180 days to close."
	stats={[
		{ label: 'Days since you sold', value: `Day ${value.day}` },
		{ label: 'What to do now', value: status }
	]}
>
	<svg viewBox="0 0 320 150">
		<rect x={X0} y="66" width={x(45) - X0} height="18" rx="9" class="zone identify" />
		<rect x={x(45)} y="66" width={x(180) - x(45)} height="18" class="zone close" />
		<rect x={x(180)} y="66" width={x(END) - x(180)} height="18" class="zone late" />
		{#each [[0, 'Sold'], [45, 'Day 45'], [180, 'Day 180']] as [d, name] (d)}
			<line x1={x(d)} x2={x(d)} y1="56" y2="94" class="tick" />
			<text x={x(d)} y="112" text-anchor="middle" class="tag" font-size="11">{name}</text>
		{/each}
		<g class="marker" style:translate="{x(value.day) - X0}px 0">
			<path d="M {X0},60 L {X0 - 8},44 L {X0 + 8},44 Z" class="pointer" />
			<circle cx={X0} cy="36" r="10" class="clock" />
		</g>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Days since the sale closed"
				bind:value={value.day}
				min={0}
				max={END}
				format={(v) => `Day ${v}`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.identify {
		fill: var(--rt-blue);
	}
	.close {
		fill: var(--rt-up);
	}
	.late {
		fill: var(--rt-line);
	}
	.tick {
		stroke: var(--rt-ink);
		stroke-width: 2;
	}
	.marker {
		transition: translate var(--rt-motion) var(--rt-motion-ease);
	}
	.pointer {
		fill: var(--rt-ink);
	}
	.clock {
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 2;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.marker {
			transition: none;
		}
	}
</style>

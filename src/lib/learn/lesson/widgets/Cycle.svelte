<script module>
	export const PHASES = ['Recovery', 'Expansion', 'Peak', 'Slowdown'];
</script>

<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.t ??= 10;

	const X0 = 20;
	const W = 280;
	const MID = 100;
	const AMP = 56;

	const yAt = (t) => MID - Math.sin(((t / 100) * 2 - 0.5) * Math.PI) * AMP;
	const wave = Array.from({ length: 51 }, (_, i) => i * 2)
		.map((t, i) => `${i ? 'L' : 'M'} ${(X0 + (t / 100) * W).toFixed(1)},${yAt(t).toFixed(1)}`)
		.join(' ');

	const phase = $derived(PHASES[Math.min(3, Math.floor(value.t / 25))]);

	$effect(() => {
		value.phase = phase;
	});
</script>

<Scene
	label="The real estate cycle as a wave: recovery, expansion, hypersupply, recession."
	stats={[{ label: 'Where the market is', value: phase }]}
>
	<svg viewBox="0 0 320 190">
		{#each PHASES as name, i (name)}
			<rect
				x={X0 + (i * W) / 4}
				y="20"
				width={W / 4}
				height="150"
				class="band"
				class:here={phase === name}
			/>
			<text x={X0 + (i * W) / 4 + W / 8} y="184" text-anchor="middle" class="tag" font-size="10"
				>{name}</text
			>
		{/each}
		<path d={wave} class="wave" />
		<circle cx={X0 + (value.t / 100) * W} cy={yAt(value.t)} r="9" class="dot" />
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob label="Move through time" bind:value={value.t} min={0} max={99} format={() => phase} />
		{/if}
	{/snippet}
</Scene>

<style>
	.band {
		fill: transparent;
		transition: fill var(--rt-motion) ease;
	}
	.band.here {
		fill: var(--rt-paper);
	}
	.wave {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 3;
	}
	.dot {
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 2;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>

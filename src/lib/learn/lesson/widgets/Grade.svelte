<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.drop ??= 0;

	const WALL = 96;
	const FAR = 304;
	const BASE = 104;
	const PER_INCH = 3;

	const farY = $derived(BASE + value.drop * PER_INCH);
	const yAt = (x) => BASE + ((x - WALL) / (FAR - WALL)) * (farY - BASE);
	const ok = $derived(value.drop >= 6);
	const flow = $derived(value.drop > 0 ? 'Away' : value.drop < 0 ? 'Toward the house' : 'Pools');
	const pools = $derived(value.drop <= 0);
	const ground = $derived(`M ${WALL},${BASE} L ${FAR},${farY} L ${FAR},160 L ${WALL},160 Z`);
	const arrow = $derived.by(() => {
		const dir = value.drop >= 0 ? 1 : -1;
		const a = dir > 0 ? 150 : 250;
		const b = dir > 0 ? 250 : 150;
		const ay = yAt(a) - 12;
		const by = yAt(b) - 12;
		return { a, b, ay, by, dir };
	});

	$effect(() => {
		value.ok = ok;
	});
</script>

<Scene
	label="Ground beside a house. Slide the drop over the first ten feet and see which way rain runs."
	stats={[
		{ label: 'Drop over 10 feet', value: `${value.drop} in` },
		{ label: 'Water runs', value: flow, tone: value.drop > 0 ? 'up' : undefined },
		{ label: '6-inch rule', value: ok ? 'Met' : 'Not yet', tone: ok ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 160">
		<rect x="24" y="40" width={WALL - 24} height={BASE - 40} class="wall" />
		<path d="M 16,40 L 60,12 L 104,40 Z" class="roof" />
		<rect x="24" y={BASE} width={WALL - 24} height="56" class="footing" />
		<path d={ground} class="soil" />
		{#if pools}
			<ellipse cx={WALL + 14} cy={BASE} rx="18" ry="4" class="puddle" />
		{/if}
		{#if value.drop !== 0}
			<line x1={arrow.a} y1={arrow.ay} x2={arrow.b} y2={arrow.by} class="flow" class:ok />
			<circle cx={arrow.b} cy={arrow.by} r="5" class="head" class:ok />
		{/if}
		{#each [140, 190, 240, 290] as x (x)}
			<line x1={x} x2={x - 4} y1="18" y2="30" class="rain" />
		{/each}
		<text x={WALL + 8} y="56" class="tag" font-size="10">first 10 feet</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Drop over the first 10 feet"
				bind:value={value.drop}
				min={-6}
				max={12}
				step={1}
				format={(v) => `${v} in`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.wall {
		fill: var(--rt-paper);
		stroke: var(--rt-ink-2);
		stroke-width: 1.5;
	}
	.roof {
		fill: var(--rt-ink-2);
	}
	.footing {
		fill: color-mix(in srgb, var(--rt-ink-2) 40%, var(--rt-paper));
	}
	.soil {
		fill: color-mix(in srgb, var(--rt-gold-3) 45%, var(--rt-paper));
	}
	.puddle {
		fill: var(--rt-blue);
		opacity: 0.7;
	}
	.flow {
		stroke: var(--rt-gold-3);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.head {
		fill: var(--rt-gold-3);
	}
	.flow.ok {
		stroke: var(--rt-up);
	}
	.head.ok {
		fill: var(--rt-up);
	}
	.rain {
		stroke: var(--rt-blue);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.soil {
			transition: d var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.rain {
			animation: fall var(--rt-motion-slow) linear infinite;
		}
	}
	@keyframes fall {
		from {
			transform: translateY(-6px);
			opacity: 0;
		}
		50% {
			opacity: 1;
		}
		to {
			transform: translateY(10px);
			opacity: 0;
		}
	}
</style>

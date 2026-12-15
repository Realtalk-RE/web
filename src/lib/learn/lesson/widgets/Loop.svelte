<script>
	import Scene from '../Scene.svelte';
	import { play } from '#lib/feedback/sound.js';

	let {
		value = $bindable({}),
		stations = ['Buy', 'Rehab', 'Rent', 'Refinance', 'Repeat'],
		stage,
		token = '$',
		interactive = true
	} = $props();

	value.at ??= 0;

	const CX = 160;
	const CY = 112;
	const R = 72;

	const points = $derived(
		stations.map((name, i) => {
			const angle = (i / stations.length) * Math.PI * 2 - Math.PI / 2;
			return {
				name,
				x: CX + Math.cos(angle) * R,
				y: CY + Math.sin(angle) * R,
				lx: CX + Math.cos(angle) * (R + 30),
				ly: CY + Math.sin(angle) * (R + 30) + 4
			};
		})
	);

	const lit = $derived(stage ?? value.at + 1);
	const coinAngle = $derived(((Math.max(lit, 1) - 1) / stations.length) * 360);

	function go(i) {
		if (!interactive || stage !== undefined) return;
		value.at = i;
		play('pick');
	}
</script>

<Scene label="A loop of steps: {stations.join(', ')}.">
	<svg viewBox="0 0 320 224">
		<circle cx={CX} cy={CY} r={R} class="track" />
		<circle
			cx={CX}
			cy={CY}
			r={R}
			class="trail"
			pathLength="100"
			style:stroke-dashoffset={100 - (Math.max(lit - 1, 0) / stations.length) * 100}
		/>
		{#each points as p, i (p.name)}
			<g
				class="station"
				class:lit={lit > i}
				role="button"
				tabindex={interactive && stage === undefined ? 0 : -1}
				aria-label={p.name}
				onclick={() => go(i)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && go(i)}
			>
				<circle cx={p.x} cy={p.y} r="7" class="dot" />
				<text x={p.lx} y={p.ly} text-anchor="middle" class="name" font-size="12">{p.name}</text>
			</g>
		{/each}
		<g class="orbit" style:rotate="{coinAngle}deg">
			<circle cx={CX} cy={CY - R} r="13" class="coin" />
			<text x={CX} y={CY - R + 4.5} text-anchor="middle" class="coin-mark" font-size="13"
				>{token}</text
			>
		</g>
	</svg>
</Scene>

<style>
	.track {
		fill: none;
		stroke: var(--rt-line);
		stroke-width: 6;
	}
	.trail {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 6;
		stroke-linecap: round;
		stroke-dasharray: 100 100;
		transform-box: view-box;
		transform-origin: 160px 112px;
		rotate: -90deg;
		transition: stroke-dashoffset var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.orbit {
		transform-box: view-box;
		transform-origin: 160px 112px;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.coin {
		pointer-events: none;
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 2;
	}
	.coin-mark {
		fill: var(--rt-gold-5);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.station {
		cursor: pointer;
		outline: none;
	}
	.dot {
		fill: var(--rt-paper);
		stroke: var(--rt-ink-2);
		stroke-width: 3;
		transform-box: fill-box;
		transform-origin: center;
		transition:
			fill var(--rt-motion) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.station.lit .dot {
		fill: var(--rt-blue);
		stroke: var(--rt-blue);
		scale: 1.25;
	}
	.station:focus-visible .dot {
		stroke: var(--rt-blue);
		stroke-width: 4;
	}
	.name {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
		transition: fill var(--rt-motion) ease;
	}
	.station.lit .name {
		fill: var(--rt-ink);
	}
	@media (prefers-reduced-motion: reduce) {
		.trail,
		.orbit,
		.dot {
			transition: none;
		}
	}
</style>

<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.jobs ??= 0;

	const vacancy = $derived(Math.max(2, Math.min(12, Math.round((7 - 1.2 * value.jobs) * 10) / 10)));
	const rentGrowth = $derived(Math.round((1 + 1.2 * value.jobs) * 10) / 10);
	const HOUSES = 10;
	const lit = $derived(Math.round(HOUSES * (1 - vacancy / 20)));

	$effect(() => {
		value.vacancy = vacancy;
		value.rentGrowth = rentGrowth;
	});
</script>

<Scene
	label="A town where job growth fills homes and pushes rents up."
	stats={[
		{ label: 'Local job growth', value: `${value.jobs}%` },
		{ label: 'Vacancy', value: `${vacancy}%`, tone: vacancy <= 4 ? 'up' : undefined },
		{ label: 'Rent growth', value: `${rentGrowth}%`, tone: rentGrowth > 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 140">
		<rect x="20" y="20" width="50" height="60" rx="4" class="office" />
		{#each [0, 1, 2] as row (row)}
			{#each [0, 1] as col (col)}
				<rect
					x={30 + col * 18}
					y={30 + row * 16}
					width="10"
					height="9"
					class="pane"
					class:on={value.jobs > row - 1}
				/>
			{/each}
		{/each}
		<text x="45" y="96" text-anchor="middle" class="tag" font-size="11">Jobs</text>
		{#each Array.from({ length: HOUSES }, (_, i) => i) as i (i)}
			<g
				class="home"
				class:on={i < lit}
				style:transition-delay="{i * 40}ms"
				transform="translate({90 + (i % 5) * 44} {i < 5 ? 20 : 74})"
			>
				<path d="M 2,18 L 18,4 L 34,18 Z" class="roof" />
				<rect x="6" y="18" width="24" height="20" class="wall" />
				<rect x="14" y="24" width="8" height="8" class="win" />
			</g>
		{/each}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Local job growth"
				bind:value={value.jobs}
				min={-2}
				max={4}
				step={0.5}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.office {
		fill: var(--rt-ink-2);
	}
	.pane {
		fill: var(--rt-wash);
		transition: fill var(--rt-motion) ease;
	}
	.pane.on {
		fill: var(--rt-gold-2);
	}
	.roof {
		fill: var(--rt-line);
		transition: fill var(--rt-motion) ease;
	}
	.wall {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 1.5;
	}
	.win {
		fill: var(--rt-wash);
		transition: fill var(--rt-motion) ease;
	}
	.home {
		transition: opacity var(--rt-motion) ease;
		opacity: 0.55;
	}
	.home.on {
		opacity: 1;
	}
	.home.on .roof {
		fill: var(--rt-blue);
	}
	.home.on .win {
		fill: var(--rt-gold-2);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>

<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.realEstate ??= 400;
	value.otherWork ??= 2000;

	const total = $derived(value.realEstate + value.otherWork);
	const share = $derived(total ? value.realEstate / total : 0);
	const passHours = $derived(value.realEstate > 750);
	const passHalf = $derived(share > 0.5);

	$effect(() => {
		value.qualifies = passHours && passHalf;
	});
</script>

<Scene
	label="A year of work hours split between real estate and everything else."
	stats={[
		{
			label: 'Over 750 hours',
			value: passHours ? 'Yes' : 'No',
			tone: passHours ? 'up' : undefined
		},
		{
			label: 'Over half your time',
			value: passHalf ? 'Yes' : 'No',
			tone: passHalf ? 'up' : undefined
		},
		{
			label: 'Professional status',
			value: passHours && passHalf ? 'Qualifies' : 'Not yet',
			tone: passHours && passHalf ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 120">
		<rect x="16" y="40" width="288" height="36" rx="18" class="other" />
		<rect x="16" y="40" width="288" height="36" rx="18" class="re" style:scale="{share} 1" />
		<line x1="160" x2="160" y1="30" y2="86" class="half" />
		<text x="160" y="24" text-anchor="middle" class="tag" font-size="11">Half your hours</text>
		<text x="24" y="104" class="tag" font-size="11">Real estate {value.realEstate} h</text>
		<text x="296" y="104" text-anchor="end" class="tag" font-size="11"
			>Other work {value.otherWork} h</text
		>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Hours in real estate"
				bind:value={value.realEstate}
				min={0}
				max={2500}
				step={50}
				format={(v) => `${v} h`}
			/>
			<Knob
				label="Hours at other jobs"
				bind:value={value.otherWork}
				min={0}
				max={2500}
				step={50}
				format={(v) => `${v} h`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.other {
		fill: var(--rt-line);
	}
	.re {
		fill: var(--rt-blue);
		transform-box: fill-box;
		transform-origin: left;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.half {
		stroke: var(--rt-ink);
		stroke-width: 2;
		stroke-dasharray: 4 3;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.re {
			transition: none;
		}
	}
</style>

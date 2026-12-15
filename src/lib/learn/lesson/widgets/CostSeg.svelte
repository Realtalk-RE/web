<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, building = 800000 } = $props();

	value.shortLife ??= 0;

	const fast = $derived(building * (value.shortLife / 100));
	const slow = $derived(building - fast);
	const firstYear = $derived(fast + slow / 27.5);
	const plain = $derived(building / 27.5);

	$effect(() => {
		value.firstYear = firstYear;
	});
</script>

<Scene
	label="A building split into long-life structure and short-life parts that can be deducted in year one."
	stats={[
		{ label: 'Short-life parts', value: money(fast) },
		{
			label: 'Year-one deduction',
			value: money(firstYear),
			tone: firstYear > plain ? 'up' : undefined
		},
		{ label: 'Without a study', value: money(plain) }
	]}
>
	<svg viewBox="0 0 320 170">
		<path d="M 60,70 L 160,22 L 260,70 Z" class="roof" />
		<rect x="70" y="70" width="180" height="84" class="structure" />
		<rect
			x="70"
			y="70"
			width="180"
			height="84"
			class="parts"
			style:scale="1 {value.shortLife / 100}"
		/>
		{#if value.shortLife > 0}
			{#each [0, 1, 2] as i (i)}
				<g class="tag-group" style:animation-delay="{i * 90}ms">
					<rect x={84 + i * 56} y="132" width="40" height="14" rx="4" class="part" />
				</g>
			{/each}
		{/if}
		<text x="160" y="166" text-anchor="middle" class="tag" font-size="11">
			Short-life parts: 5, 7 and 15 years
		</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Share a study finds in short-life parts"
				bind:value={value.shortLife}
				min={0}
				max={35}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.roof {
		fill: var(--rt-ink-2);
	}
	.structure {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.parts {
		fill: var(--rt-up);
		opacity: 0.85;
		transform-box: fill-box;
		transform-origin: bottom;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.part {
		fill: var(--rt-gold-2);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.tag-group {
			animation: pop var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			translate: 0 8px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.parts {
			transition: none;
		}
	}
</style>

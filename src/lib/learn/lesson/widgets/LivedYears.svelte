<script>
	import Scene from '../Scene.svelte';
	import { play } from '#lib/feedback/sound.js';

	let { value = $bindable({}), locked = false, married = false } = $props();

	value.years ??= ['rented', 'rented', 'rented', 'lived', 'rented'];

	const lived = $derived(value.years.filter((y) => y === 'lived').length);
	const qualifies = $derived(lived >= 2);
	const cap = $derived(married ? 500000 : 250000);

	$effect(() => {
		value.lived = lived;
	});

	function toggle(i) {
		if (locked) return;
		value.years[i] = value.years[i] === 'lived' ? 'rented' : 'lived';
		play(value.years[i] === 'lived' ? 'pick' : 'drop');
	}
</script>

<Scene
	label="Five years before the sale. Tap a year to switch it between lived in and rented out."
	stats={[
		{ label: 'Years you lived there', value: `${lived} of 5` },
		{
			label: 'Tax-free gain',
			value: qualifies ? `Up to $${cap.toLocaleString('en-US')}` : 'None',
			tone: qualifies ? 'up' : undefined
		}
	]}
>
	<div class="years">
		{#each value.years as year, i (i)}
			<button
				type="button"
				class="year"
				class:lived={year === 'lived'}
				disabled={locked}
				aria-pressed={year === 'lived'}
				onclick={() => toggle(i)}
			>
				<svg viewBox="0 0 48 44" aria-hidden="true">
					<path d="M 6,22 L 24,6 L 42,22" class="roof" />
					<rect x="10" y="20" width="28" height="20" class="walls" />
					{#if year === 'lived'}
						<circle cx="24" cy="28" r="5" class="person" />
						<path d="M 17,40 Q 24,31 31,40" class="person" />
					{:else}
						<rect x="20" y="28" width="8" height="12" class="door" />
					{/if}
				</svg>
				<span class="year__n">Year {i + 1}</span>
				<span class="year__what">{year === 'lived' ? 'Lived in' : 'Rented'}</span>
			</button>
		{/each}
	</div>
</Scene>

<style>
	.years {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--rt-space-2);
		padding: var(--rt-space-4) var(--rt-space-3);
	}
	.year {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-1);
		padding: var(--rt-space-2) var(--rt-space-1);
		border: 2px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.year:active:not(:disabled) {
		scale: 0.95;
	}
	.year.lived {
		border-color: var(--rt-blue);
		color: var(--rt-ink);
	}
	.year:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	svg {
		width: 100%;
		max-width: 3rem;
	}
	.roof {
		fill: none;
		stroke: var(--rt-ink-2);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.lived .roof {
		stroke: var(--rt-blue);
	}
	.walls {
		fill: var(--rt-wash);
	}
	.door {
		fill: var(--rt-ink-2);
	}
	.person {
		fill: var(--rt-blue);
	}
	.year__n {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.year__what {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	@media (prefers-reduced-motion: no-preference) {
		.lived svg {
			animation: hop var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}
	@keyframes hop {
		40% {
			translate: 0 -4px;
		}
	}
</style>

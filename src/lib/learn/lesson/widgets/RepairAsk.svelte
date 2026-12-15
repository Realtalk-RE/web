<script>
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';
	import { play } from '#lib/feedback/sound.js';

	let { value = $bindable({}), locked = false } = $props();

	const FINDINGS = [
		{ key: 'roof', label: 'Roof at end of life', cost: 12000, big: true },
		{ key: 'sewer', label: 'Cracked sewer line', cost: 6500, big: true },
		{ key: 'panel', label: 'Unsafe electrical panel', cost: 2500, big: true },
		{ key: 'faucet', label: 'Dripping faucet', cost: 150, big: false },
		{ key: 'carpet', label: 'Worn carpet', cost: 1200, big: false },
		{ key: 'paint', label: 'Scuffed paint', cost: 400, big: false }
	];

	value.on ??= {};

	const picked = $derived(FINDINGS.filter((f) => value.on[f.key]));
	const ask = $derived(picked.reduce((s, f) => s + f.cost, 0));
	const big = $derived(picked.filter((f) => f.big).length);
	const small = $derived(picked.length - big);
	const mood = $derived(picked.length === 0 ? 0 : small === 0 ? 1 : small >= 2 ? -1 : -0.4);

	$effect(() => {
		value.ask = ask;
		value.big = big;
		value.small = small;
	});

	function toggle(key) {
		if (locked) return;
		value.on[key] = !value.on[key];
		play(value.on[key] ? 'pick' : 'drop');
	}
</script>

<Scene
	label="An inspection report. Pick which findings go into your repair request and watch how the seller reacts."
	stats={[
		{ label: 'Your ask', value: money(ask) },
		{ label: 'Big items', value: `${big} of 3`, tone: big === 3 ? 'up' : undefined },
		{ label: 'Small items', value: `${small}` }
	]}
>
	<svg viewBox="0 0 320 170">
		<rect x="14" y="14" width="190" height="146" rx="10" class="board" />
		<rect x="84" y="8" width="50" height="12" rx="4" class="clip" />
		{#each FINDINGS as f, i (f.key)}
			{@const on = value.on[f.key]}
			<g class="row" class:on>
				{#if on}
					<path d="M 25.5 {38 + i * 20} l 3 3 l 5.5 -6" class="tick" />
				{:else}
					<circle cx="30" cy={38 + i * 20} r="4" class={f.big ? 'sev big' : 'sev'} />
				{/if}
				<text x="40" y={41.5 + i * 20} font-size="9" class="label">{f.label}</text>
				<text x="194" y={41.5 + i * 20} font-size="8.5" text-anchor="end" class="cost"
					>{money(f.cost)}</text
				>
			</g>
		{/each}

		<g transform="translate(262 74)">
			<circle r="34" class="face" class:happy={mood > 0} />
			<circle cx="-11" cy="-8" r="3.5" class="eye" />
			<circle cx="11" cy="-8" r="3.5" class="eye" />
			<path d="M -14 12 Q 0 {12 + mood * 12} 14 12" class="mouth" />
		</g>
		<text x="262" y="132" font-size="8.5" text-anchor="middle" class="caption">Seller</text>
		<text x="262" y="148" font-size="9" text-anchor="middle" class="verdict"
			>{mood > 0 ? 'Fair. Let’s talk.' : mood < 0 ? 'Nitpicking?' : 'Waiting…'}</text
		>
	</svg>

	{#snippet controls()}
		<div class="picks">
			{#each FINDINGS as f (f.key)}
				<button
					type="button"
					class="pick"
					class:on={value.on[f.key]}
					aria-pressed={Boolean(value.on[f.key])}
					disabled={locked}
					onclick={() => toggle(f.key)}>{f.label}</button
				>
			{/each}
		</div>
	{/snippet}
</Scene>

<style>
	.board {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 1.5;
	}
	.clip {
		fill: var(--rt-ink-2);
	}
	.sev {
		fill: var(--rt-line);
	}
	.sev.big {
		fill: var(--rt-gold-3);
	}
	.label,
	.cost,
	.caption,
	.verdict {
		font-family: var(--rt-font-family);
	}
	.label {
		fill: var(--rt-ink-2);
		font-weight: 600;
	}
	.row.on .label {
		fill: var(--rt-ink);
	}
	.cost,
	.caption {
		fill: var(--rt-ink-2);
	}
	.verdict {
		fill: var(--rt-ink);
		font-weight: 600;
	}
	.tick {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.face {
		fill: var(--rt-gold-2);
		transition: fill var(--rt-motion) ease;
	}
	.face.happy {
		fill: color-mix(in srgb, var(--rt-up) 45%, var(--rt-gold-1));
	}
	.eye {
		fill: var(--rt-gold-5);
	}
	.mouth {
		fill: none;
		stroke: var(--rt-gold-5);
		stroke-width: 3;
		stroke-linecap: round;
		transition: d var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.picks {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.pick {
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		text-align: left;
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.pick.on {
		border-color: var(--rt-blue);
		color: var(--rt-ink);
	}
	.pick:active:not(:disabled) {
		scale: 0.96;
	}
	.pick:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: no-preference) {
		.tick {
			stroke-dasharray: 12;
			animation: draw var(--rt-motion) var(--rt-motion-ease-out) backwards;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 12;
		}
	}
</style>

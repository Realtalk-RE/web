<script>
	import Scene from '../Scene.svelte';
	import { play } from '#lib/feedback/sound.js';

	let { value = $bindable({}), locked = false } = $props();

	const HABITS = [
		{ key: 'account', label: 'Its own bank account', good: true },
		{ key: 'paperwork', label: 'Keep up the paperwork', good: true },
		{ key: 'insured', label: 'Insurance names the LLC', good: true },
		{ key: 'commingle', label: 'Pay personal bills from it', good: false }
	];

	value.on ??= { account: false, paperwork: false, insured: false, commingle: true };

	const strength = $derived(HABITS.reduce((s, h) => s + (value.on[h.key] === h.good ? 1 : 0), 0));
	const holds = $derived(strength === HABITS.length);

	$effect(() => {
		value.holds = holds;
	});

	function toggle(key) {
		if (locked) return;
		value.on[key] = !value.on[key];
		play(value.on[key] ? 'pick' : 'drop');
	}
</script>

<Scene
	label="An LLC shield between a rental's lawsuits and your personal assets."
	stats={[
		{ label: 'Shield strength', value: `${strength} of ${HABITS.length}` },
		{
			label: 'Personal assets',
			value: holds ? 'Separated' : 'At risk',
			tone: holds ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 130">
		<g transform="translate(24 40)">
			<path d="M 0,26 L 26,4 L 52,26 Z" class="roof" />
			<rect x="6" y="26" width="40" height="30" class="wall" />
			<text x="26" y="76" text-anchor="middle" class="tag" font-size="11">Rental</text>
		</g>
		<path
			d="M 160,20 L 190,30 L 190,70 Q 190,100 160,112 Q 130,100 130,70 L 130,30 Z"
			class="shield"
			style:opacity={0.2 + (strength / HABITS.length) * 0.8}
			class:holds
		/>
		{#each Array.from({ length: HABITS.length - strength }, (_, i) => i) as c (c)}
			<path d="M {150 + c * 6},{40 + c * 16} l 12,10 l -8,8 l 10,12" class="crack" />
		{/each}
		<g transform="translate(244 44)">
			<rect x="0" y="0" width="52" height="40" rx="6" class="vault" />
			<circle cx="26" cy="20" r="8" class="dial" />
			<text x="26" y="62" text-anchor="middle" class="tag" font-size="11">You</text>
		</g>
	</svg>

	{#snippet controls()}
		<div class="habits">
			{#each HABITS as h (h.key)}
				<button
					type="button"
					class="habit"
					class:on={value.on[h.key]}
					aria-pressed={value.on[h.key]}
					disabled={locked}
					onclick={() => toggle(h.key)}>{h.label}</button
				>
			{/each}
		</div>
	{/snippet}
</Scene>

<style>
	.roof {
		fill: var(--rt-ink-2);
	}
	.wall {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 1.5;
	}
	.shield {
		fill: var(--rt-blue);
		transition: opacity var(--rt-motion-slow) ease;
	}
	.shield.holds {
		fill: var(--rt-up);
	}
	.crack {
		fill: none;
		stroke: var(--rt-gold-3);
		stroke-width: 2.5;
		stroke-linecap: round;
	}
	.vault {
		fill: var(--rt-ink-2);
	}
	.dial {
		fill: var(--rt-gold-2);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.habits {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.habit {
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
	.habit.on {
		border-color: var(--rt-blue);
		color: var(--rt-ink);
	}
	.habit:active:not(:disabled) {
		scale: 0.96;
	}
	.habit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: no-preference) {
		.crack {
			animation: zap var(--rt-motion) var(--rt-motion-ease) backwards;
		}
		.shield.holds {
			animation: boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}
	@keyframes zap {
		from {
			opacity: 0;
			scale: 0.4;
		}
	}
	@keyframes boop {
		40% {
			scale: 1.06;
		}
	}
	.shield {
		transform-box: fill-box;
		transform-origin: center;
	}
</style>

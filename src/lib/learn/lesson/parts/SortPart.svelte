<script>
	import { flip } from 'svelte/animate';
	import { crossfade } from 'svelte/transition';
	import { shuffle } from '../format.js';
	import { play } from '#lib/feedback/sound.js';

	let { step, status, onready, seed } = $props();

	const [send, receive] = crossfade({ duration: 320 });
	const startOrder = () => shuffle(step.items, seed).map(([text, bin]) => ({ text, bin, at: -1 }));

	let items = $state(startOrder());
	let picked = $state('');
	let checked = $state(false);

	const settled = $derived(status === 'right' || status === 'shown');
	const pile = $derived(items.filter((i) => i.at === -1));

	$effect(() => {
		onready(pile.length === 0);
	});

	$effect(() => {
		if (status === 'idle') checked = false;
	});

	function pick(item) {
		if (settled) return;
		if (item.at !== -1) {
			item.at = -1;
			play('pick');
			return;
		}
		picked = picked === item.text ? '' : item.text;
		play('pick');
	}

	function drop(bin) {
		if (settled || !picked) return;
		const item = items.find((i) => i.text === picked);
		item.at = bin;
		picked = '';
		play('drop');
	}

	export function check() {
		checked = true;
		return items.every((i) => i.at === i.bin);
	}

	export function reveal() {
		for (const item of items) item.at = item.bin;
		checked = true;
	}
</script>

<div class="sort">
	<div class="sort__pile" aria-label="Items to sort">
		{#each pile as item (item.text)}
			<button
				type="button"
				class="chip"
				class:on={picked === item.text}
				aria-pressed={picked === item.text}
				in:receive={{ key: item.text }}
				out:send={{ key: item.text }}
				animate:flip={{ duration: 240 }}
				onclick={() => pick(item)}>{item.text}</button
			>
		{:else}
			<p class="sort__empty">All sorted. Press Check.</p>
		{/each}
	</div>

	<div class="sort__bins">
		{#each step.bins as bin, b (bin)}
			<div class="bin" class:ready={picked}>
				<button
					type="button"
					class="bin__head"
					disabled={!picked || settled}
					onclick={() => drop(b)}
				>
					{bin}
				</button>
				<div class="bin__body">
					{#each items.filter((i) => i.at === b) as item (item.text)}
						<button
							type="button"
							class="chip"
							class:good={checked && item.at === item.bin}
							class:bad={checked && status === 'wrong' && item.at !== item.bin}
							in:receive={{ key: item.text }}
							out:send={{ key: item.text }}
							animate:flip={{ duration: 240 }}
							onclick={() => pick(item)}>{item.text}</button
						>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.sort {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.sort__pile {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		min-height: 3rem;
	}
	.sort__empty {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.sort__bins {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-3);
	}
	.bin {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-height: 10rem;
		padding: var(--rt-space-2);
		border: 2px dashed var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		transition: border-color var(--rt-motion) ease;
	}
	.bin.ready {
		border-color: var(--rt-blue);
	}
	.bin__head {
		padding: var(--rt-space-2);
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.bin.ready .bin__head {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}
	.bin__head:disabled {
		cursor: default;
	}
	.bin__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.chip {
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
	.chip.on {
		border-color: var(--rt-blue);
		color: var(--rt-blue-text);
		translate: 0 -2px;
	}
	.chip.good {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
	}
	.chip.bad {
		border-color: var(--rt-error);
	}
	.chip:focus-visible,
	.bin__head:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: no-preference) {
		.chip.bad {
			animation: shake var(--rt-motion-slow) ease;
		}
		.chip.good {
			animation: boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}
	@keyframes shake {
		20% {
			translate: -6px 0;
		}
		40% {
			translate: 5px 0;
		}
		60% {
			translate: -3px 0;
		}
	}
	@keyframes boop {
		40% {
			scale: 1.05;
		}
	}
</style>

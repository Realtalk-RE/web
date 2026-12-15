<script>
	import { flip } from 'svelte/animate';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import HouseBuild from '../widgets/HouseBuild.svelte';
	import Loop from '../widgets/Loop.svelte';
	import { shuffle } from '../format.js';
	import { play } from '#lib/feedback/sound.js';

	let { step, status, onready, seed } = $props();

	const STEP_MS = 340;

	function scrambled() {
		let order = shuffle(step.items, seed);
		if (order.every((item, i) => item === step.items[i])) order = [...order.slice(1), order[0]];
		return order;
	}

	let order = $state(scrambled());
	let running = $state(false);
	let runStage = $state(0);
	let badIndex = $state(-1);
	let dragging = $state(-1);
	let dragY = $state(0);
	let list;

	const settled = $derived(status === 'right' || status === 'shown');
	const locked = $derived(settled || running);
	const sceneStage = $derived(running || status !== 'idle' ? runStage : 0);

	$effect(() => {
		onready(true);
	});

	$effect(() => {
		if (status === 'idle') badIndex = -1;
	});

	function move(from, to) {
		if (locked || to < 0 || to >= order.length || from === to) return;
		const next = [...order];
		const [item] = next.splice(from, 1);
		next.splice(to, 0, item);
		order = next;
		play('drop');
	}

	function rowHeight() {
		const row = list?.querySelector('li');
		return row ? row.getBoundingClientRect().height + 8 : 56;
	}

	function startDrag(event, index) {
		if (locked) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		dragging = index;
		dragY = 0;
		play('pick');
	}

	function moveDrag(event) {
		if (dragging < 0) return;
		dragY += event.movementY;
		const h = rowHeight();
		if (dragY > h / 2 && dragging < order.length - 1) {
			move(dragging, dragging + 1);
			dragging += 1;
			dragY -= h;
		} else if (dragY < -h / 2 && dragging > 0) {
			move(dragging, dragging - 1);
			dragging -= 1;
			dragY += h;
		}
	}

	function endDrag() {
		dragging = -1;
		dragY = 0;
	}

	const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

	export async function check() {
		running = true;
		runStage = 0;
		let prefix = 0;
		while (prefix < order.length && order[prefix] === step.items[prefix]) prefix += 1;
		for (let k = 1; k <= prefix; k++) {
			runStage = k;
			play('drop');
			await wait(STEP_MS);
		}
		running = false;
		if (prefix < order.length) badIndex = prefix;
		return prefix === order.length;
	}

	export function reveal() {
		order = [...step.items];
		runStage = step.items.length;
		badIndex = -1;
	}
</script>

<div class="order">
	{#if step.scene === 'house'}
		<HouseBuild stage={sceneStage} interactive={false} />
	{:else if step.scene === 'loop'}
		<Loop stations={order} stage={sceneStage} interactive={false} token={step.token ?? '$'} />
	{/if}

	<ol class="order__list" bind:this={list} aria-label="Drag to reorder, or use the arrows">
		{#each order as item, i (item)}
			<li
				animate:flip={{ duration: dragging >= 0 ? 160 : 260 }}
				class="order__row"
				class:lifted={dragging === i}
				class:done={i < runStage}
				class:bad={i === badIndex && status === 'wrong'}
				style:translate={dragging === i ? `0 ${dragY}px` : null}
			>
				<span class="order__num">{i + 1}</span>
				<span
					class="order__chip"
					role="button"
					tabindex="-1"
					onpointerdown={(e) => startDrag(e, i)}
					onpointermove={moveDrag}
					onpointerup={endDrag}
					onpointercancel={endDrag}
				>
					<span class="order__grip" aria-hidden="true"><Icon name="grip" size={16} /></span>
					<span class="order__text">{item}</span>
				</span>
				<span class="order__moves">
					<button
						type="button"
						aria-label="Move {item} up"
						disabled={locked || i === 0}
						onclick={() => move(i, i - 1)}
					>
						<Icon name="chevron-down" size={16} />
					</button>
					<button
						type="button"
						aria-label="Move {item} down"
						disabled={locked || i === order.length - 1}
						onclick={() => move(i, i + 1)}
					>
						<Icon name="chevron-down" size={16} />
					</button>
				</span>
			</li>
		{/each}
	</ol>
</div>

<style>
	.order {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.order__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.order__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		position: relative;
	}
	.order__num {
		flex: none;
		width: 1.5rem;
		text-align: center;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.order__chip {
		flex: 1;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 3rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-blue-text);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		cursor: grab;
		touch-action: none;
		user-select: none;
		transition:
			border-color var(--rt-motion) ease,
			background-color var(--rt-motion) ease,
			box-shadow var(--rt-motion) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.order__grip {
		display: grid;
		color: var(--rt-ink-2);
	}
	.lifted {
		z-index: calc(var(--rt-z-raised) + 1);
	}
	.lifted .order__chip {
		cursor: grabbing;
		border-color: var(--rt-blue);
		box-shadow: var(--rt-shadow-raise);
		scale: 1.03;
	}
	.done .order__chip {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
		color: var(--rt-ink);
	}
	.bad .order__chip {
		border-color: var(--rt-error);
	}
	.order__moves {
		display: flex;
		flex-direction: column;
	}
	.order__moves button {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 1.5rem;
		border: 0;
		padding: 0;
		background: none;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.order__moves button:first-child {
		rotate: 180deg;
	}
	.order__moves button:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.order__moves button:focus-visible {
		outline: var(--rt-focus-ring);
	}
	@media (prefers-reduced-motion: no-preference) {
		.done .order__chip {
			animation: boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.bad .order__chip {
			animation: shake var(--rt-motion-slow) ease;
		}
	}
	@keyframes boop {
		40% {
			scale: 1.04;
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
</style>

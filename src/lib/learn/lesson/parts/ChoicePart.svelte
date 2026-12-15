<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import WidgetSlot from './WidgetSlot.svelte';
	import { play } from '#lib/feedback/sound.js';

	let { step, status, onready } = $props();

	let picked = $state(-1);
	let value = $state({});
	const settled = $derived(status === 'right' || status === 'shown');

	function pick(i) {
		if (settled) return;
		picked = i;
		play('pick');
		onready(true);
	}

	export function check() {
		return picked === step.answer;
	}

	export function reveal() {
		picked = step.answer;
	}
</script>

<div class="choice">
	{#if step.widget}<WidgetSlot widget={step.widget} bind:value locked />{/if}
	<div class="choice__options" role="radiogroup" aria-label={step.title}>
		{#each step.options as option, i (option)}
			{@const isPicked = picked === i}
			<button
				type="button"
				role="radio"
				aria-checked={isPicked}
				class="choice__option"
				class:picked={isPicked}
				class:right={isPicked && settled}
				class:wrong={isPicked && status === 'wrong'}
				disabled={settled}
				onclick={() => pick(i)}
			>
				<span class="choice__key" aria-hidden="true">
					{#if isPicked && settled}<Icon
							name="check"
							size={16}
							stroke={3}
						/>{:else}{String.fromCharCode(65 + i)}{/if}
				</span>
				<span>{option}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.choice {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.choice__options {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.choice__option {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		min-height: 3.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-align: left;
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			background-color var(--rt-motion) ease,
			translate var(--rt-motion-press) ease;
	}
	@media (hover: hover) {
		.choice__option:hover:not(:disabled) {
			background: var(--rt-motion-tint);
		}
	}
	.choice__option:active:not(:disabled) {
		translate: 0 2px;
		border-bottom-width: 2px;
	}
	.choice__option:disabled {
		cursor: default;
	}
	.choice__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.choice__key {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.picked {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 6%, var(--rt-paper));
	}
	.picked .choice__key {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}
	.right {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
	}
	.right .choice__key {
		background: var(--rt-up);
	}
	.wrong {
		border-color: var(--rt-error);
		background: var(--rt-paper);
	}
	.wrong .choice__key {
		background: var(--rt-error);
	}
	@media (prefers-reduced-motion: no-preference) {
		.right {
			animation: boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.wrong {
			animation: shake var(--rt-motion-slow) ease;
		}
	}
	@keyframes boop {
		40% {
			scale: 1.03;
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
		80% {
			translate: 2px 0;
		}
	}
</style>

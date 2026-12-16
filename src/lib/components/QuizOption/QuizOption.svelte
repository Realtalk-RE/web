<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		label,
		keyLabel = '',
		state = 'idle',
		variant = 'option',
		radio = false,
		disabled = false,
		onpick
	} = $props();
</script>

<button
	type="button"
	role={radio ? 'radio' : undefined}
	aria-checked={radio ? state !== 'idle' : undefined}
	aria-pressed={radio ? undefined : state === 'picked'}
	class="rt-quiz-option rt-quiz-option--{variant} rt-quiz-option--{state}"
	{disabled}
	onclick={() => onpick?.()}
>
	{#if keyLabel}
		<span class="rt-quiz-option__key" aria-hidden="true">
			{#if state === 'right'}<Icon name="check" size={16} stroke={3} />{:else}{keyLabel}{/if}
		</span>
	{/if}
	<span>{label}</span>
</button>

<style>
	.rt-quiz-option {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		box-sizing: border-box;
		width: 100%;
		min-height: 3rem;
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
		font-weight: var(--rt-meta-weight);
		text-align: left;
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			background-color var(--rt-motion) ease,
			translate var(--rt-motion-press) ease;
	}
	.rt-quiz-option--option {
		min-height: 3.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.rt-quiz-option--term {
		color: var(--rt-blue-text);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	@media (hover: hover) {
		.rt-quiz-option:hover:not(:disabled) {
			background: var(--rt-motion-tint);
		}
	}
	.rt-quiz-option:active:not(:disabled) {
		translate: 0 2px;
		border-bottom-width: 2px;
	}
	.rt-quiz-option:disabled {
		cursor: default;
	}
	.rt-quiz-option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-quiz-option__key {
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
		font-weight: 600;
	}
	.rt-quiz-option--picked {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 6%, var(--rt-paper));
	}
	.rt-quiz-option--picked .rt-quiz-option__key {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}
	.rt-quiz-option--right {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
		color: var(--rt-ink);
	}
	.rt-quiz-option--right .rt-quiz-option__key {
		background: var(--rt-up);
		color: var(--rt-on-cta);
	}
	.rt-quiz-option--wrong {
		border-color: var(--rt-error);
	}
	.rt-quiz-option--wrong .rt-quiz-option__key {
		background: var(--rt-error);
		color: var(--rt-on-cta);
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-quiz-option--right {
			animation: rt-quiz-option-boop var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.rt-quiz-option--wrong {
			animation: rt-quiz-option-shake var(--rt-motion-slow) ease;
		}
	}
	@keyframes rt-quiz-option-boop {
		40% {
			scale: 1.04;
		}
	}
	@keyframes rt-quiz-option-shake {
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

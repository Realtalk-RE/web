<script>
	import QuizOption from '#lib/components/QuizOption/QuizOption.svelte';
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
			<QuizOption
				radio
				label={option}
				keyLabel={String.fromCharCode(65 + i)}
				state={isPicked ? (settled ? 'right' : status === 'wrong' ? 'wrong' : 'picked') : 'idle'}
				disabled={settled}
				onpick={() => pick(i)}
			/>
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
</style>

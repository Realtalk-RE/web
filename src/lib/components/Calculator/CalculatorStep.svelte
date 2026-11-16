<script>
	/**
	 * RealTalk CalculatorStep — canvas artboard N4a "Calculator · one question at a time".
	 * Progress bars and "4 of 6", the question in Display (it labels the field), a 56px
	 * Squircle 24 field in Title 600 with its $ / % / /mo marks, and Next (cta, squircle,
	 * "Run my numbers" on the last step — 40% until there's an answer). Under it: Back, "I don't
	 * know, estimate it" for the questions we can estimate, and the Enter hint.
	 * Enter goes to the next question; skipping clears the value so the result estimates it.
	 */
	import Button from '../Button/Button.svelte';
	import CalculatorProgress from './CalculatorProgress.svelte';
	import { cashFlowSteps, cleanNumber } from './cashFlow.js';

	let { steps = cashFlowSteps, step = $bindable(0), values = $bindable({}), onrun } = $props();

	const uid = $props.id();
	const current = $derived(steps[step]);
	const value = $derived(values[current.key] ?? '');
	const last = $derived(step === steps.length - 1);

	function go() {
		if (last) onrun?.();
		else step += 1;
	}

	function next() {
		if (value) go();
	}

	function skip() {
		values = { ...values, [current.key]: '' };
		go();
	}
</script>

<div class="rt-calc-step">
	<CalculatorProgress
		total={steps.length}
		reached={step + 1}
		label="Question {step + 1} of {steps.length}"
	/>
	<span class="rt-calc-step__count">{step + 1} of {steps.length}</span>
	<label class="rt-calc-step__question" for="rt-calc-step-{uid}">{current.question}</label>

	<div class="rt-calc-step__row">
		<div class="rt-calc-step__field" class:rt-calc-step__field--prefixed={!!current.prefix}>
			{#if current.prefix}<span class="rt-calc-step__prefix" aria-hidden="true"
					>{current.prefix}</span
				>{/if}
			{#if current.options}
				<select
					id="rt-calc-step-{uid}"
					{value}
					onchange={(event) => (values = { ...values, [current.key]: event.currentTarget.value })}
				>
					{#each current.options as option (option.value)}
						<option value={option.value}>{option.label}</option>
					{/each}
				</select>
			{:else}
				<input
					id="rt-calc-step-{uid}"
					{value}
					placeholder={current.placeholder}
					inputmode="decimal"
					autocomplete="off"
					oninput={(event) => {
						const typed = cleanNumber(event.currentTarget.value);
						event.currentTarget.value = typed;
						values = { ...values, [current.key]: typed };
					}}
					onkeydown={(event) => {
						if (event.key !== 'Enter' || !value) return;
						event.preventDefault();
						go();
					}}
				/>
			{/if}
			{#if current.suffix}<span class="rt-calc-step__suffix" aria-hidden="true"
					>{current.suffix}</span
				>{/if}
		</div>
		<Button variant="primary" size="large" shape="squircle" disabled={!value} onclick={next}>
			{last ? 'Run my numbers' : 'Next'}
		</Button>
	</div>

	<div class="rt-calc-step__foot">
		{#if step > 0}
			<Button variant="outline" size="small" onclick={() => (step -= 1)}>Back</Button>
		{/if}
		{#if current.canSkip}
			<Button variant="tint" size="small" onclick={skip}>I don’t know, estimate it</Button>
		{/if}
		<span class="rt-calc-step__hint">Press Enter for next</span>
	</div>
</div>

<style>
	.rt-calc-step {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calc-step__count,
	.rt-calc-step__hint {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-calc-step__question {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-calc-step__row {
		display: flex;
		gap: 0.5rem;
	}

	.rt-calc-step__field {
		position: relative;
		flex: 1;
		min-width: 0;
	}
	.rt-calc-step__field input {
		width: 100%;
		height: 3.5rem;
		box-sizing: border-box;
		padding: 0 3.5rem 0 1.25rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		outline: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.rt-calc-step__field select {
		width: 100%;
		height: 3.5rem;
		box-sizing: border-box;
		padding: 0 3rem 0 1.25rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		outline: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
		appearance: auto;
	}
	.rt-calc-step__field select:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-calc-step__field--prefixed input {
		padding-left: 2.5rem;
	}
	.rt-calc-step__field input::placeholder {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	/* Focus: the same 2px Blue edge as Input. */
	.rt-calc-step__field input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}

	.rt-calc-step__prefix,
	.rt-calc-step__suffix {
		position: absolute;
		top: 0;
		line-height: 3.5rem;
		color: var(--rt-ink-2);
		pointer-events: none;
	}
	.rt-calc-step__prefix {
		left: 1.25rem;
		font-size: var(--rt-title-size);
	}
	.rt-calc-step__suffix {
		right: 1.25rem;
	}

	.rt-calc-step__foot {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-calc-step__hint {
		margin-left: auto;
	}
</style>

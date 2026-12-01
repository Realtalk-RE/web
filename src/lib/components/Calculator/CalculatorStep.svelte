<script>
	import { tick } from 'svelte';
	import Button from '../Button/Button.svelte';
	import { artFor } from './art.js';
	import { cashFlowSteps, cleanNumber } from './cashFlow.js';

	let { steps = cashFlowSteps, step = $bindable(0), values = $bindable({}), onrun } = $props();

	const MOST_NAMED_STEPS = 8;

	const uid = $props.id();
	const current = $derived(steps[step]);
	const value = $derived(values[current.key] ?? '');
	const last = $derived(step === steps.length - 1);
	let field = $state();

	async function move(to) {
		step = to;
		await tick();
		field?.focus({ preventScroll: true });
	}

	function go() {
		if (last) onrun?.();
		else move(step + 1);
	}

	function next() {
		if (value) go();
	}

	function skip() {
		values = { ...values, [current.key]: '' };
		go();
	}
</script>

<div class="rt-calc-step" class:rt-calc-step--long={steps.length > MOST_NAMED_STEPS}>
	<ol class="rt-calc-step__steps" aria-label="Question {step + 1} of {steps.length}">
		{#each steps as item, i (item.key)}
			<li class:reached={i <= step} aria-current={i === step ? 'step' : undefined}>
				<span class="rt-calc-step__bar" aria-hidden="true"></span>
				<span class="rt-calc-step__name">{item.short ?? item.label}</span>
			</li>
		{/each}
	</ol>
	<span class="rt-calc-step__count" aria-hidden="true">{step + 1} of {steps.length}</span>

	<img class="rt-calc-step__art" src={artFor(current)} alt="" width="220" height="176" />
	<label class="rt-calc-step__question" for="rt-calc-step-{uid}">{current.question}</label>
	{#if current.hint}<p class="rt-calc-step__why" id="rt-calc-why-{uid}">{current.hint}</p>{/if}

	<div class="rt-calc-step__row">
		<div class="rt-calc-step__field" class:rt-calc-step__field--prefixed={!!current.prefix}>
			{#if current.prefix}<span class="rt-calc-step__prefix" aria-hidden="true"
					>{current.prefix}</span
				>{/if}
			{#if current.options}
				<select
					bind:this={field}
					id="rt-calc-step-{uid}"
					aria-describedby={current.hint ? `rt-calc-why-${uid}` : undefined}
					{value}
					onchange={(event) => (values = { ...values, [current.key]: event.currentTarget.value })}
				>
					{#each current.options as option (option.value)}
						<option value={option.value}>{option.label}</option>
					{/each}
				</select>
			{:else}
				<input
					bind:this={field}
					id="rt-calc-step-{uid}"
					aria-describedby={current.hint ? `rt-calc-why-${uid}` : undefined}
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
			<Button variant="outline" size="small" onclick={() => move(step - 1)}>Back</Button>
		{/if}
		{#if current.canSkip}
			<Button variant="tint" size="small" onclick={skip}>I don’t know, estimate it</Button>
		{/if}
	</div>
</div>

<style>
	.rt-calc-step {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
		text-align: center;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calc-step__steps {
		align-self: stretch;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
		text-align: left;
	}
	.rt-calc-step__steps li {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
		color: var(--rt-ink-2);
	}
	.rt-calc-step__bar {
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-calc-step__steps li.reached .rt-calc-step__bar {
		background: var(--rt-ink);
	}
	.rt-calc-step__steps li[aria-current] {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-calc-step__name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-calc-step__count {
		display: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-calc-step__art {
		width: 13.75rem;
		height: 11rem;
		margin-top: 0.75rem;
	}

	.rt-calc-step__question {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.rt-calc-step__why {
		max-width: 32.5rem;
		margin: -0.75rem 0 0;
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}

	.rt-calc-step__row {
		display: flex;
		gap: 0.5rem;
		width: 100%;
		max-width: 32.5rem;
		text-align: left;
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
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.5rem;
	}

	.rt-calc-step--long .rt-calc-step__steps {
		gap: 0.25rem;
	}
	.rt-calc-step--long .rt-calc-step__name {
		display: none;
	}
	.rt-calc-step--long .rt-calc-step__count {
		display: block;
		margin-top: -0.75rem;
	}

	@container (max-width: 34rem) {
		.rt-calc-step__name {
			display: none;
		}
		.rt-calc-step__count {
			display: block;
			margin-top: -0.75rem;
		}
		.rt-calc-step__art {
			width: 7.5rem;
			height: 6rem;
			margin-top: 0;
		}
		.rt-calc-step__question {
			font-size: var(--rt-title-size);
			line-height: var(--rt-title-line);
		}
		.rt-calc-step__why {
			order: 1;
			margin: 0;
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
		.rt-calc-step__foot {
			order: 2;
		}
		.rt-calc-step__row {
			flex-direction: column;
		}
		.rt-calc-step__field {
			flex: none;
		}
	}
</style>

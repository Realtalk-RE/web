<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import { amountOf } from './record.js';
	import { hintFor, monthTyped, shownNumber } from './fields.js';

	let {
		id,
		spec,
		value = '',
		suggestion = null,
		error = '',
		hint = '',
		rent = null,
		fromCard = false,
		onedit
	} = $props();

	const uid = $props.id();
	let editing = $state(false);
	let explained = $state(false);

	const shown = $derived(
		spec.kind === 'money' && !editing && amountOf(value) !== null
			? shownNumber(amountOf(value))
			: value
	);
	const unit = $derived(spec.kind === 'percent' ? '%' : (spec.per ?? ''));
	const label = $derived(
		suggestion && unit
			? `${spec.label} (${unit.replace('/', 'per ').replace('yr', 'year').replace('mo', 'month')})`
			: spec.label
	);
	const note = $derived(
		hint || (fromCard ? 'From your deal card' : hintFor(spec, value, suggestion, rent))
	);
	const inputmode = $derived(
		spec.inputmode ?? { text: 'text', month: 'numeric', count: 'decimal' }[spec.kind] ?? 'decimal'
	);

	function type(text) {
		const next = spec.kind === 'month' ? monthTyped(text) : text;
		if (next !== value) onedit(next);
	}
</script>

<div
	class="ask"
	class:ask--full={spec.full}
	data-field={id}
	onfocusin={() => (editing = true)}
	onfocusout={() => (editing = false)}
>
	<Field
		id="door-{id}"
		{label}
		prefix={spec.kind === 'money' ? '$' : ''}
		suffix={suggestion ? '' : unit}
		placeholder={spec.kind === 'month' ? 'MM/YYYY' : shownNumber(suggestion)}
		options={spec.options ?? null}
		estimated={!!suggestion}
		format={spec.kind === 'month' ? monthTyped : undefined}
		{inputmode}
		{error}
		hint={note}
		bind:value={() => shown, type}
	/>
	{#if spec.tip}
		<span class="ask__why">
			<Button
				variant="tertiary"
				size="glyph"
				shape="circle"
				aria-label="What counts as {spec.label.toLowerCase()}?"
				aria-expanded={explained}
				aria-controls="{uid}-tip"
				onclick={() => (explained = !explained)}
				onmouseenter={() => (explained = true)}
				onmouseleave={() => (explained = false)}
				onblur={() => (explained = false)}>?</Button
			>
		</span>
		{#if explained}<span class="ask__tip" id="{uid}-tip" role="tooltip">{spec.tip}</span>{/if}
	{/if}
</div>

<style>
	.ask {
		position: relative;
		min-width: 0;
	}
	.ask--full {
		grid-column: 1 / -1;
	}
	.ask__why {
		position: absolute;
		z-index: var(--rt-z-raised);
		top: var(--rt-space-2);
		right: var(--rt-space-3);
	}
	.ask__why :global(.rt-button) {
		width: 1rem;
		font-size: var(--rt-meta-size);
	}
	.ask__tip {
		position: absolute;
		z-index: var(--rt-z-floating);
		top: var(--rt-space-6);
		right: 0;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-card);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		box-shadow: var(--rt-shadow-lift);
	}
</style>

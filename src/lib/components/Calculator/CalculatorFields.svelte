<script>
	import Tag from '../Tag/Tag.svelte';
	import { cleanNumber, termYears } from './cashFlow.js';

	let { steps = [], fields = [], values = $bindable({}) } = $props();

	const uid = $props.id();
	const byKey = $derived(Object.fromEntries(steps.map((s) => [s.key, s])));
	const sections = $derived(
		(fields.length ? fields : [{ label: 'Your numbers', note: '', keys: steps.map((s) => s.key) }])
			.map((f) => ({
				...f,
				note: f.loan ? `${termYears(values)}-year fixed` : f.note,
				items: f.keys.map((k) => byKey[k]).filter(Boolean)
			}))
			.filter((f) => f.items.length)
	);

	function type(key, event) {
		const typed = cleanNumber(event.currentTarget.value);
		event.currentTarget.value = typed;
		values = { ...values, [key]: typed };
	}

	function choose(key, event) {
		values = { ...values, [key]: event.currentTarget.value };
	}
</script>

<section class="rt-calc-fields" aria-label="Your numbers">
	{#each sections as section (section.label)}
		<div class="rt-calc-fields__group">
			<div class="rt-calc-fields__head">
				<b>{section.label}</b>
				{#if section.note}<span>{section.note}</span>{/if}
			</div>
			{#each section.items as item (item.key)}
				{@const id = `rt-calc-field-${uid}-${item.key}`}
				<div class="rt-calc-fields__row">
					<span class="rt-calc-fields__words">
						<span class="rt-calc-fields__label">
							<label for={id}>{item.label ?? item.question}</label>
							{#if item.canSkip && !values[item.key]}<Tag kind="accent" label="Estimated" />{/if}
						</span>
						{#if item.hint}<span class="rt-calc-fields__hint">{item.hint}</span>{/if}
					</span>
					<span
						class="rt-calc-fields__field"
						class:rt-calc-fields__field--prefixed={!!item.prefix}
						class:rt-calc-fields__field--suffixed={!!item.suffix}
					>
						{#if item.prefix}<span class="rt-calc-fields__prefix" aria-hidden="true"
								>{item.prefix}</span
							>{/if}
						{#if item.options}
							<select
								{id}
								value={values[item.key] ?? ''}
								onchange={(event) => choose(item.key, event)}
							>
								{#each item.options as option (option.value)}
									<option value={option.value}>{option.label}</option>
								{/each}
							</select>
						{:else}
							<input
								{id}
								value={values[item.key] ?? ''}
								placeholder={item.placeholder}
								inputmode="decimal"
								autocomplete="off"
								oninput={(event) => type(item.key, event)}
							/>
						{/if}
						{#if item.suffix}<span class="rt-calc-fields__suffix" aria-hidden="true"
								>{item.suffix}</span
							>{/if}
					</span>
				</div>
			{/each}
		</div>
	{/each}
</section>

<style>
	.rt-calc-fields {
		display: flex;
		flex-direction: column;
		padding: 0.25rem 1.75rem 0.75rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calc-fields__group {
		display: flex;
		flex-direction: column;
		padding: 1.25rem 0 0.25rem;
	}
	.rt-calc-fields__group + .rt-calc-fields__group {
		border-top: 1px solid var(--rt-line);
	}

	.rt-calc-fields__head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-calc-fields__head b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-calc-fields__head span,
	.rt-calc-fields__hint {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-calc-fields__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 13.75rem;
		gap: 1rem;
		align-items: center;
		padding: 0.625rem 0;
	}
	.rt-calc-fields__words {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		min-width: 0;
	}
	.rt-calc-fields__label {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-calc-fields__label label {
		font-weight: 600;
	}

	.rt-calc-fields__field {
		position: relative;
		display: block;
	}
	.rt-calc-fields__field input {
		width: 100%;
		height: 3.25rem;
		box-sizing: border-box;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		outline: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}
	.rt-calc-fields__field select {
		width: 100%;
		height: 3.25rem;
		box-sizing: border-box;
		padding: 0 2.5rem 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		outline: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink);
		appearance: auto;
	}
	.rt-calc-fields__field select:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-calc-fields__field--prefixed input {
		padding-left: 2rem;
	}
	.rt-calc-fields__field--suffixed input {
		padding-right: 3rem;
	}
	.rt-calc-fields__field input::placeholder {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.rt-calc-fields__field input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-calc-fields__prefix,
	.rt-calc-fields__suffix {
		position: absolute;
		top: 0;
		line-height: 3.25rem;
		color: var(--rt-ink-2);
		pointer-events: none;
	}
	.rt-calc-fields__prefix {
		left: 1rem;
	}
	.rt-calc-fields__suffix {
		right: 1rem;
	}

	@media (max-width: 40rem) {
		.rt-calc-fields {
			padding: 0.25rem 1.25rem 0.75rem;
		}
		.rt-calc-fields__row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}
	}
</style>

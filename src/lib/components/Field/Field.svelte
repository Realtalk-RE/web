<script>
	let {
		label = '',
		hint = '',
		prefix = '',
		suffix = '',
		placeholder = '',
		options = null,
		value = $bindable(''),
		error = '',
		disabled = false,
		estimated = false,
		inputmode = 'decimal',
		format = undefined,
		id = undefined,
		index = 0,
		onkeydown = undefined,
		el = $bindable()
	} = $props();

	const uid = $props.id();
	const fieldId = $derived(id ?? `rt-field-${uid}`);
	const hintId = $derived(`${fieldId}-hint`);
	const errorId = $derived(`${fieldId}-error`);
	let focused = $state(false);

	function type(event) {
		const typed = format ? format(event.currentTarget.value) : event.currentTarget.value;
		event.currentTarget.value = typed;
		value = typed;
	}
</script>

<div class="rt-field" style:--rt-field-index={index}>
	<div
		class="rt-field__box"
		class:rt-field__box--focused={focused}
		class:rt-field__box--filled={value !== '' && value != null}
		class:rt-field__box--error={!!error}
		class:rt-field__box--disabled={disabled}
	>
		<label class="rt-field__label" for={fieldId}>{label}</label>
		<span class="rt-field__row">
			{#if prefix}<span class="rt-field__affix" aria-hidden="true">{prefix}</span>{/if}
			{#if options}
				<select
					bind:this={el}
					id={fieldId}
					{disabled}
					bind:value
					onfocus={() => (focused = true)}
					onblur={() => (focused = false)}
					aria-invalid={error ? 'true' : undefined}
					aria-describedby={error ? errorId : hint ? hintId : undefined}
				>
					{#each options as option (option.value)}
						<option value={option.value}>{option.label}</option>
					{/each}
				</select>
				<svg class="rt-field__chevron" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
					<path
						d="M5 7.5l5 5 5-5"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			{:else}
				<input
					bind:this={el}
					id={fieldId}
					{onkeydown}
					{value}
					{placeholder}
					{inputmode}
					{disabled}
					autocomplete="off"
					oninput={type}
					onfocus={() => (focused = true)}
					onblur={() => (focused = false)}
					aria-invalid={error ? 'true' : undefined}
					aria-describedby={error ? errorId : hint ? hintId : undefined}
				/>
			{/if}
			{#if suffix}<span class="rt-field__affix rt-field__affix--end" aria-hidden="true"
					>{suffix}</span
				>{/if}
		</span>
		{#if estimated && !value}<span class="rt-field__estimated">Estimated</span>{/if}
	</div>
	{#if error}
		<p class="rt-field__message rt-field__message--error" id={errorId} role="alert">{error}</p>
	{:else if hint}
		<p class="rt-field__message" id={hintId}>{hint}</p>
	{/if}
</div>

<style>
	.rt-field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
		font-family: var(--rt-font-family);
		animation: rt-field-in var(--rt-motion-slow) var(--rt-motion-ease) both;
		animation-delay: calc(min(var(--rt-field-index), 6) * 40ms);
	}

	.rt-field__box {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 3rem;
		padding: 0.25rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			0 0 0 0 transparent;
		transition: box-shadow var(--rt-motion) ease-out;
	}
	.rt-field__box--focused {
		box-shadow:
			inset 0 0 0 1px var(--rt-blue),
			0 0 0 1px var(--rt-blue);
	}
	.rt-field__box--error {
		box-shadow:
			inset 0 0 0 1px var(--rt-error),
			0 0 0 1px var(--rt-error);
		animation: rt-field-shake var(--rt-motion) ease-in-out;
	}
	.rt-field__box--disabled {
		opacity: var(--rt-disabled-opacity);
	}

	.rt-field__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
		transition:
			color var(--rt-motion) ease-out,
			transform 240ms cubic-bezier(0.22, 1.4, 0.36, 1);
		transform-origin: left center;
	}
	.rt-field__box--focused .rt-field__label {
		color: var(--rt-blue-text);
		transform: translateY(-1px) scale(1.02);
	}
	.rt-field__box--error .rt-field__label {
		color: var(--rt-error);
	}

	.rt-field__row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
	}
	.rt-field__affix {
		flex: none;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.rt-field__affix--end {
		order: 1;
	}

	input,
	select {
		flex: 1;
		min-width: 0;
		height: 1.375rem;
		padding: 0;
		border: 0;
		outline: none;
		background: transparent;
		font-family: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}
	input::placeholder {
		color: var(--rt-ink-2);
		font-weight: 400;
		opacity: 0.8;
	}
	select {
		appearance: none;
		padding-right: var(--rt-space-6);
		cursor: pointer;
	}
	.rt-field__chevron {
		position: absolute;
		right: 0;
		color: var(--rt-ink-2);
		pointer-events: none;
		transition: transform var(--rt-motion) var(--rt-motion-ease);
	}
	.rt-field__box--focused .rt-field__chevron {
		transform: rotate(180deg);
	}

	.rt-field__estimated {
		position: absolute;
		top: 0.5rem;
		right: 1rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-blue) 12%, transparent);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		pointer-events: none;
		animation: rt-field-tag-in var(--rt-motion) var(--rt-motion-ease) both;
	}

	.rt-field__message {
		margin: 0;
		padding: 0 1rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-field__message--error {
		color: var(--rt-error);
		animation: rt-field-message-in var(--rt-motion) ease-out both;
	}

	@keyframes rt-field-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}
	@keyframes rt-field-shake {
		25% {
			transform: translateX(-4px);
		}
		75% {
			transform: translateX(4px);
		}
	}
	@keyframes rt-field-tag-in {
		from {
			opacity: 0;
			transform: scale(0.8);
		}
	}
	@keyframes rt-field-message-in {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-field,
		.rt-field__box--error,
		.rt-field__estimated,
		.rt-field__message--error {
			animation: none;
		}
		.rt-field__label,
		.rt-field__chevron,
		.rt-field__box {
			transition: none;
		}
		.rt-field__box--focused .rt-field__label,
		.rt-field__box--focused .rt-field__chevron {
			transform: none;
		}
	}
</style>

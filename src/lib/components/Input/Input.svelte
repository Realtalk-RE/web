<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		kind = 'text',
		rows = 2,
		label = '',
		placeholder = '',
		value = $bindable(''),
		error = '',
		disabled = false,
		type = 'text',
		inputmode = undefined,
		autocomplete = 'off',
		id = undefined
	} = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `rt-input-${uid}`);
	const errorId = $derived(`${inputId}-error`);
	let input = $state();
	let focused = $state(false);
	const floated = $derived(focused || value !== '');
	const multiline = $derived(kind === 'multiline');

	function clear() {
		value = '';
		input?.focus();
	}

	function next(event) {
		if (event.key !== 'Enter' || kind !== 'text') return;
		const form = event.currentTarget.form;
		if (!form) return;
		const fields = [...form.querySelectorAll('[data-next]')];
		const after = fields[fields.indexOf(event.currentTarget) + 1];
		if (after) {
			event.preventDefault();
			after.focus();
		}
	}
</script>

<div
	class="rt-input rt-input--{kind}"
	class:rt-input--error={!!error}
	class:rt-input--labelled={!!label && kind !== 'search'}
	class:rt-input--floated={floated}
>
	<span class="rt-input__field">
		{#if kind === 'search'}
			<span class="rt-input__icon"><Icon name="search" size={20} /></span>
			<label class="rt-input__hidden" for={inputId}>{label || placeholder || 'Search'}</label>
		{:else if label}
			<label class="rt-input__label" for={inputId}>{label}</label>
		{/if}
		{#if multiline}
			<textarea
				bind:this={input}
				id={inputId}
				{rows}
				placeholder={!label || focused ? placeholder : ''}
				{disabled}
				data-next
				bind:value
				onfocus={() => (focused = true)}
				onblur={() => (focused = false)}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={error ? errorId : undefined}
			></textarea>
		{:else}
			<input
				bind:this={input}
				id={inputId}
				type={kind === 'search' ? 'search' : type}
				placeholder={kind === 'search' ? placeholder || label : !label || focused ? placeholder : ''}
				{disabled}
				{inputmode}
				{autocomplete}
				data-next
				bind:value
				onfocus={() => (focused = true)}
				onblur={() => (focused = false)}
				onkeydown={next}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={error ? errorId : undefined}
			/>
		{/if}
		{#if value && !disabled && !multiline}
			<button
				type="button"
				class="rt-input__clear"
				onclick={clear}
				aria-label={label ? `Clear ${label}` : 'Clear'}
			>
				<span class="rt-input__clear-dot"><Icon name="x" size={10} /></span>
			</button>
		{/if}
	</span>
	{#if error}<span class="rt-input__error" id={errorId} role="alert">{error}</span>{/if}
</div>

<style>
	.rt-input {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-family: var(--rt-font-family);
	}

	.rt-input__field {
		position: relative;
		display: flex;
		align-items: center;
		height: 3rem;
		box-sizing: border-box;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		transition:
			border-color var(--rt-motion-press) ease-out,
			box-shadow 0.12s ease-out;
	}

	.rt-input--multiline .rt-input__field {
		height: auto;
		min-height: 3rem;
		align-items: stretch;
	}

	.rt-input--search .rt-input__field {
		height: 2.75rem;
		border-radius: var(--rt-radius-search);
		corner-shape: round;
		background: var(--rt-wash);
	}
	.rt-input--search:not(.rt-input--error) .rt-input__field:not(:focus-within) {
		border-color: transparent;
	}

	.rt-input__field:focus-within {
		border-color: var(--rt-blue);
		box-shadow: 0 0 0 1px var(--rt-blue);
	}
	.rt-input--error .rt-input__field {
		border-color: var(--rt-error);
		box-shadow: 0 0 0 1px var(--rt-error);
	}

	.rt-input__field input {
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		padding: 0 3rem 0 1rem;
		border: 0;
		border-radius: inherit;
		corner-shape: inherit;
		outline: none;
		background: transparent;
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		-webkit-appearance: none;
		appearance: none;
	}
	.rt-input__field textarea {
		width: 100%;
		box-sizing: border-box;
		min-height: 3rem;
		padding: 0.75rem 1rem;
		border: 0;
		border-radius: inherit;
		corner-shape: inherit;
		outline: none;
		background: transparent;
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		resize: vertical;
		field-sizing: content;
	}
	.rt-input__field textarea::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-input--labelled .rt-input__field textarea {
		padding-top: var(--rt-space-5);
	}

	.rt-input__field input::-webkit-search-cancel-button {
		display: none;
	}
	.rt-input__field input::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-input--labelled .rt-input__field input {
		padding-top: var(--rt-space-5);
		padding-bottom: 0.25rem;
	}
	.rt-input--search .rt-input__field input {
		padding: 0 3rem 0 var(--rt-space-7);
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
	}

	.rt-input__label {
		position: absolute;
		left: 1rem;
		top: 0.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		pointer-events: none;
		transition: all var(--rt-motion-press) ease-out;
	}
	.rt-input--floated .rt-input__label {
		top: 0.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-input__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.rt-input__icon {
		position: absolute;
		left: 1rem;
		display: flex;
		color: var(--rt-ink);
		pointer-events: none;
	}

	.rt-input__clear {
		position: absolute;
		right: 0.25rem;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-input__clear-dot {
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		background: var(--rt-ink-2);
		color: var(--rt-paper);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-input__clear:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
		border-radius: 50%;
	}

	.rt-input__error {
		padding-left: 1rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-error);
	}
</style>

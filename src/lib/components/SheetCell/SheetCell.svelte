<script>
	import { tick } from 'svelte';

	let {
		id,
		value = '',
		placeholder = '',
		suffix = '',
		options = null,
		align = 'end',
		inputmode = 'decimal',
		oninput = undefined,
		onfocus = undefined,
		onblur = undefined,
		onkeydown = undefined
	} = $props();

	async function focus(event) {
		const cell = event.currentTarget;
		onfocus?.(event);
		await tick();
		if (document.activeElement === cell) cell.select?.();
	}
</script>

<span class="rt-sheet-cell rt-sheet-cell--{align}">
	{#if options}
		<select
			{id}
			{value}
			{onfocus}
			{onblur}
			{onkeydown}
			onchange={(event) => oninput?.(event.currentTarget.value)}
		>
			{#each options as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	{:else}
		<input
			{id}
			{value}
			{placeholder}
			{inputmode}
			{onblur}
			{onkeydown}
			type="text"
			autocomplete="off"
			onfocus={focus}
			oninput={(event) => oninput?.(event.currentTarget.value)}
		/>
		{#if suffix}<span class="rt-sheet-cell__suffix" aria-hidden="true">{suffix}</span>{/if}
	{/if}
</span>

<style>
	.rt-sheet-cell {
		display: flex;
		align-items: center;
		width: 100%;
		min-width: 0;
		height: 100%;
		min-height: 2.25rem;
		box-sizing: border-box;
		padding-inline: var(--rt-space-3);
		color: var(--rt-blue-text);
		cursor: text;
	}
	.rt-sheet-cell:hover {
		background: var(--rt-motion-tint);
	}
	.rt-sheet-cell:focus-within {
		background: var(--rt-paper);
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}
	input,
	select {
		flex: 1;
		width: 100%;
		min-width: 0;
		height: 100%;
		min-height: inherit;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		outline: none;
		background: transparent;
		color: inherit;
		font: inherit;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
		letter-spacing: inherit;
	}
	select {
		cursor: pointer;
	}
	option {
		background: var(--rt-paper);
		color: var(--rt-ink);
	}
	.rt-sheet-cell--end :is(input, select) {
		text-align: right;
		text-align-last: right;
	}
	input::placeholder {
		color: var(--rt-ink-2);
		font-weight: var(--rt-weight-regular);
		opacity: 1;
	}
	.rt-sheet-cell__suffix {
		flex: none;
		padding-left: var(--rt-space-1);
		color: var(--rt-ink-2);
	}
	@media (pointer: coarse) {
		.rt-sheet-cell {
			min-height: 2.75rem;
			font-size: var(--rt-body-size);
		}
	}
</style>

<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { readChanges, setChange } from '#lib/calculators/rehabChanges.js';

	let { calculator, values = $bindable({}), open = $bindable(false), onchange } = $props();

	const figures = $derived(calculator.figures(values));
	const whole = (n) => Math.round(n).toLocaleString('en-US');
	const digits = (text) => text.replace(/\D/g, '').slice(0, 9);
	const commas = (text) => (digits(text) ? Number(digits(text)).toLocaleString('en-US') : '');
	const percent = (text) => text.replace(/[^\d.]/g, '').slice(0, 5);
	const changed = $derived(Object.keys(readChanges(values.changes)).length > 0);
	const noCushion = $derived(String(values.contingency ?? '') === '0');

	function patch(next) {
		values = { ...values, ...next };
		onchange?.();
	}

	const change = (id, to) => patch({ changes: setChange(values.changes, id, to) });
</script>

<Sheet bind:open label="Adjust this estimate" placement="center">
	<div class="rehab-adjust">
		<SheetHeader title="Adjust this estimate" onclose={() => (open = false)} />
		<p>
			Leave off anything you’re not doing, or type your own price. Each price includes the
			contractor’s overhead and profit.
		</p>
		<ul>
			{#each figures.parts as part (part.id)}
				{@const off = part.change === 'off'}
				<li>
					<div class="rehab-adjust__field">
						<Field
							label={part.label}
							prefix={off ? '' : '$'}
							placeholder={off ? 'Left off' : whole(part.estimate)}
							inputmode="numeric"
							format={commas}
							disabled={off}
							bind:value={
								() => (typeof part.change === 'number' ? whole(part.change) : ''),
								(text) => change(part.id, digits(text))
							}
						/>
					</div>
					<Button
						variant="tint"
						size="compact"
						aria-label="{off ? 'Put back' : 'Leave off'}: {part.label}"
						onclick={() => change(part.id, off ? '' : 'off')}
						>{off ? 'Put back' : 'Leave off'}</Button
					>
				</li>
			{/each}
			<li>
				<div class="rehab-adjust__field">
					<Field
						label="Cushion for surprises"
						suffix={noCushion ? '' : '%'}
						placeholder={noCushion ? 'Left off' : '10'}
						format={percent}
						disabled={noCushion}
						bind:value={
							() => (noCushion ? '' : (values.contingency ?? '')),
							(text) => patch({ contingency: text })
						}
					/>
				</div>
				<Button
					variant="tint"
					size="compact"
					aria-label="{noCushion ? 'Put back' : 'Leave off'}: Cushion for surprises"
					onclick={() => patch({ contingency: noCushion ? '' : '0' })}
					>{noCushion ? 'Put back' : 'Leave off'}</Button
				>
			</li>
		</ul>
		<footer>
			<span class="rehab-adjust__total" role="status">
				<span>Rehab budget</span>
				<b>${whole(figures.total)}</b>
			</span>
			{#if changed}
				<Button variant="ghost" onclick={() => patch({ changes: '' })}>Undo all</Button>
			{/if}
			<Button variant="primary" onclick={() => (open = false)}>Done</Button>
		</footer>
	</div>
</Sheet>

<style>
	.rehab-adjust {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5) var(--rt-space-5) 0;
		max-height: 88dvh;
		box-sizing: border-box;
		overflow-y: auto;
	}
	.rehab-adjust > :global(*) {
		flex: none;
	}
	.rehab-adjust p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.rehab-adjust ul {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rehab-adjust li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rehab-adjust__field {
		flex: 1;
		min-width: 0;
	}
	.rehab-adjust__field :global(.rt-field__label) {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rehab-adjust li :global(.rt-button) {
		flex: none;
		min-width: 6.5rem;
	}
	.rehab-adjust footer {
		position: sticky;
		bottom: 0;
		z-index: var(--rt-z-raised);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
		padding-block: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
		background: var(--rt-paper);
	}
	.rehab-adjust__total {
		display: flex;
		flex: 1;
		flex-direction: column;
	}
	.rehab-adjust__total span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rehab-adjust__total b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
</style>

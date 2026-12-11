<script>
	import Field from '../Field/Field.svelte';
	import Tray from '../Tray/Tray.svelte';
	import { cleanNumber, termYears } from './cashFlow.js';

	let { steps = [], fields = [], values = $bindable({}) } = $props();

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

	function set(key, next) {
		values = { ...values, [key]: next };
	}
</script>

<section class="rt-calc-fields" aria-label="Your numbers">
	{#each sections as section, s (section.label)}
		<Tray title={section.label} note={section.note} span={section.span ?? (section.items.length > 2 ? 2 : 1)}>
			<div class="rt-calc-fields__panel" class:rt-calc-fields__panel--wide={section.items.length > 2}>
				{#each section.items as item, i (item.key)}
					<Field
						label={item.label ?? item.question}
						hint={item.hint}
						prefix={item.prefix}
						suffix={item.suffix}
						placeholder={item.placeholder}
						options={item.options}
						estimated={!!item.canSkip}
						format={cleanNumber}
						index={s * 3 + i}
						bind:value={() => values[item.key] ?? '', (next) => set(item.key, next)}
					/>
				{/each}
			</div>
		</Tray>
	{/each}
</section>

<style>
	.rt-calc-fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
		font-family: var(--rt-font-family);
	}

	.rt-calc-fields__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: 0.75rem;
	}
	.rt-calc-fields__panel--wide {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	@media (max-width: 40rem) {
		.rt-calc-fields,
		.rt-calc-fields__panel--wide {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>

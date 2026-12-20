<script>
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import { setRecord } from './deals.js';
	import { cleanRecord, recordFor, recordHref, recordSummary } from './records.js';

	let { deal, stepId, onchange } = $props();

	const def = $derived(recordFor(stepId));
	const record = $derived(deal.records?.[stepId] ?? null);
	let editing = $state(false);
	let draft = $state({});

	const TYPES = {
		money: 'text',
		link: 'text',
		tel: 'tel',
		email: 'email',
		date: 'date',
		text: 'text'
	};
	const MODES = { money: 'decimal', tel: 'tel', email: 'email', link: 'url' };

	function start() {
		draft = Object.fromEntries(def.fields.map((f) => [f.key, record?.[f.key] ?? '']));
		editing = true;
	}

	function save(event) {
		event.preventDefault();
		const clean = cleanRecord(stepId, draft);
		if (!clean) return;
		setRecord(deal.id, stepId, clean);
		editing = false;
		onchange?.();
	}

	function clear() {
		setRecord(deal.id, stepId, null);
		editing = false;
		onchange?.();
	}
</script>

{#if def}
	<div class="step-record">
		{#if editing}
			<form class="step-record__form" onsubmit={save}>
				{#each def.fields as field (field.key)}
					{#if field.type === 'status'}
						<Select label={field.label} options={field.options} bind:value={draft[field.key]} />
					{:else}
						<Input
							label={field.label}
							type={TYPES[field.type] ?? 'text'}
							inputmode={MODES[field.type]}
							bind:value={draft[field.key]}
						/>
					{/if}
				{/each}
				<div class="step-record__actions">
					<Button variant="primary" size="compact" type="submit">Save</Button>
					<Button variant="ghost" size="compact" onclick={() => (editing = false)}>Cancel</Button>
					{#if record}
						<Button variant="ghost" size="compact" onclick={clear}>Remove</Button>
					{/if}
				</div>
			</form>
		{:else if record}
			<DealCard
				title={deal.title}
				href={recordHref(stepId, record)}
				sub={recordSummary(stepId, record, deal)}
				value=""
				showImage={deal.kind === 'property'}
				image={deal.image}
				imageAlt="Photo of {deal.title}"
			/>
			<div class="step-record__actions">
				<Button variant="ghost" size="compact" onclick={start}>Edit</Button>
			</div>
		{:else}
			<div class="step-record__actions">
				<Button variant="tint" size="compact" onclick={start}>Add the details</Button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.step-record {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		max-width: 24rem;
		padding-top: var(--rt-space-2);
	}
	.step-record__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.step-record__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>

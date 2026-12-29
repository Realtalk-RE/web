<script>
	import AskBox from './AskBox.svelte';
	import PickOne from './PickOne.svelte';
	import { usd } from './numbers.js';
	import { amountOf } from './record.js';
	import { LOAN_FIELDS, loanKey } from './fields.js';

	let { loan, index, fields, entries, errors, hints = {}, onedit } = $props();

	const YES_NO = [
		{ id: 'yes', label: 'Yes' },
		{ id: 'no', label: 'No' }
	];
	const paid = $derived(fields.includes('payment') ? null : amountOf(loan.payment));
	const suggestionOf = (field) =>
		entries.find((entry) => entry.id === `loan${index}.${field}`)?.suggestion ?? null;
</script>

{#each ['loanType', 'rate', 'escrow', 'payment', 'balance', 'servicer'] as field (field)}
	{#if fields.includes(field)}
		{#if field === 'escrow'}
			<PickOne
				question="Does the {paid ? `${usd(paid)} ` : ''}payment include taxes and insurance?"
				value={loan.escrow}
				options={YES_NO}
				onpick={(choice) => onedit('escrow', choice)}
			/>
		{:else}
			<AskBox
				id="loan{index}.{field}"
				spec={LOAN_FIELDS[field]}
				value={loan[loanKey(field)]}
				suggestion={suggestionOf(field)}
				error={errors[`loan${index}.${field}`]}
				hint={hints[field]}
				onedit={(value) => onedit(loanKey(field), value)}
			/>
		{/if}
	{/if}
{/each}

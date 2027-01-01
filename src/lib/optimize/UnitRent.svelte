<script>
	import { untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AskBox from '#lib/doors/AskBox.svelte';
	import { amountOf } from '#lib/doors/record.js';
	import { unitRentGuess } from './moves.js';

	let { house, onsave } = $props();

	const SPEC = { label: 'Market rent', kind: 'money', per: '/mo', full: true };

	let typed = $state(untrack(() => (house.unitRent ? String(house.unitRent) : '')));
	let error = $state('');
	let problem = $state('');
	let saving = $state(false);

	const guess = $derived(unitRentGuess(house));
	const suggestion = $derived(amountOf(typed) === null ? guess : null);

	async function save(event) {
		event.preventDefault();
		const rent = typed.trim() ? amountOf(typed) : guess;
		if (!rent) {
			error = 'Enter a monthly rent, like 1,500';
			return;
		}
		error = '';
		saving = true;
		typed = String(rent);
		problem = await onsave(house, rent);
		saving = false;
	}
</script>

<form class="unit" onsubmit={save}>
	<b>How much could the part you live in rent for?</b>
	<AskBox
		id="unitRent"
		spec={SPEC}
		value={typed}
		{suggestion}
		{error}
		hint={suggestion ? 'The average of your other units' : 'What similar units nearby rent for'}
		onedit={(value) => {
			typed = value;
			error = '';
		}}
	/>
	<div>
		<Button type="submit" variant="outline" size="compact" disabled={saving}>
			{house.unitRent ? 'Update the rent' : 'Add to my rental income'}
		</Button>
	</div>
	{#if problem}<p role="alert">{problem}</p>{/if}
</form>

<style>
	.unit {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	b {
		font-weight: var(--rt-weight-semibold);
	}
	p {
		margin: 0;
		color: var(--rt-error);
	}
</style>

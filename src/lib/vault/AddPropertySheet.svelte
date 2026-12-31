<script>
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import ReminderSheet from './ReminderSheet.svelte';
	import { dealAt, saveFound } from './addHome.js';

	let { open = $bindable(false), onadded } = $props();

	let added = $state(null);

	function addProperty(found) {
		const address = saveFound(found);
		open = false;
		onadded?.(address);
		added = dealAt(address) ?? null;
	}
</script>

<Sheet bind:open placement="center" label="Add a property">
	<div class="add-property">
		<SheetHeader title="Add a property" onclose={() => (open = false)} />
		<AddPropertyForm
			plain
			cancelLabel="Cancel"
			onlookup={lookupProperty}
			onsave={addProperty}
			oncancel={() => (open = false)}
		/>
	</div>
</Sheet>

<ReminderSheet bind:home={added} />

<style>
	.add-property {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
</style>

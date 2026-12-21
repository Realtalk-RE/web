<script>
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import SquadPanel from './SquadPanel.svelte';
	import { squad } from './squad.svelte.js';
</script>

<Sheet
	open={squad.sheetOpen}
	fit
	placement="center"
	label="Your squad"
	onclose={() => squad.closeSheet()}
>
	<div class="squad-sheet">
		<SheetHeader title="Your squad" onclose={() => squad.closeSheet()} />
		<SquadPanel />
	</div>
</Sheet>

<style>
	.squad-sheet {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
</style>

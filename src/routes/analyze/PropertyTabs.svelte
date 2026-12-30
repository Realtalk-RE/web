<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { goto } from '$app/navigation';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';

	let { active = 'property' } = $props();

	const options = [
		{ id: 'property', label: 'Your property' },
		{ id: 'look-it-up', label: 'Look it up' },
		{ id: 'saved', label: 'Saved' }
	];

	const open = (id) => goto(`/analyze/${id}`, { reset: false });
</script>

<SubMenu items={options} {active} label="Property tools" onpick={open}>
	<SegmentedControl {options} {active} label="Property tools" onchange={open} />
</SubMenu>

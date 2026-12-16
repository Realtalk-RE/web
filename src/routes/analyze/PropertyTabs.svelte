<script>
	import { goto } from '$app/navigation';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';

	let { active = 'property' } = $props();

	const options = [
		{ id: 'property', label: 'Your property' },
		{ id: 'look-it-up', label: 'Look it up' },
		{ id: 'saved', label: 'Saved' }
	];
</script>

<SegmentedControl
	{options}
	{active}
	label="Property tools"
	onchange={(id) => goto(`/analyze/${id}`, { noScroll: true })}
/>

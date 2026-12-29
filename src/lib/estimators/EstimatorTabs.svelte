<script>
	import { goto } from '$app/navigation';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
</script>

<SegmentedControl
	options={ESTIMATORS}
	{active}
	label="Estimators"
	onchange={(id) => goto(ESTIMATORS.find((e) => e.id === id).href, { reset: false })}
/>

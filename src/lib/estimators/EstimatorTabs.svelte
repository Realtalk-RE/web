<script>
	import SideTabs from '#lib/SideTabs.svelte';
	import { ESTIMATORS } from '#lib/nav.js';

	let { active = 'rent' } = $props();
</script>

<SideTabs topics={ESTIMATORS} {active} label="Estimators" />

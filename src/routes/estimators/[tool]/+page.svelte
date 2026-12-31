<script>
	import EstimatorPage from '#lib/estimators/EstimatorPage.svelte';
	import { findTool } from '#lib/estimators/tools.js';

	let { data } = $props();
</script>

{#key data.id}
	<EstimatorPage tool={findTool(data.id)} />
{/key}

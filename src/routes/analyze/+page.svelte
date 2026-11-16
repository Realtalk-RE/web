<script>
	/**
	 * Analyze — canvas artboard N6 "Analyze": the six calculators to pick from, each opening
	 * N4a / N4b at /analyze/<id>. No "Recent runs" yet: runs aren't saved anywhere.
	 */
	import PageSheet from '#lib/PageSheet.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import { calculators } from '#lib/components/Calculator/calculators.js';
</script>

<svelte:head>
	<title>Analyze · RealTalk</title>
</svelte:head>

<PageSheet title="Analyze" intro="Run a deal’s numbers one question at a time.">
	<div class="analyze__calculators">
		{#each calculators as calculator (calculator.id)}
			<CalculatorTile
				href="/analyze/{calculator.id}"
				name={calculator.name}
				note={calculator.note}
				icon={calculator.icon}
			/>
		{/each}
	</div>
</PageSheet>

<style>
	.analyze__calculators {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: 0.75rem;
	}
</style>

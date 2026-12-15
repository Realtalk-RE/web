<script>
	import Calculator from '#lib/components/Calculator/Calculator.svelte';
	import { rentToPriceCalculator as calculator } from '#lib/calculators/rentToPrice.js';

	let stepping = $state(true);
	let step = $state(0);
	let values = $state(Object.fromEntries(calculator.steps.map((s) => [s.key, ''])));
	let runs = $state(0);
	let helping = $state(false);
	let answers = $state([]);
</script>

<svelte:head>
	<title>{calculator.name} calculator · RealTalk</title>
</svelte:head>

<div class="calculator">
	<Calculator
		{calculator}
		section="Calculators"
		sectionHref="/analyze"
		name={calculator.name}
		title={calculator.title}
		source={calculator.source}
		bind:stepping
		bind:step
		bind:values
		bind:runs
		bind:helping
		bind:answers
		sourcesHref="/trust"
	/>
</div>

<style>
	.calculator {
		padding: 0 var(--rt-gutter) var(--rt-space-8);
	}
	@media (max-width: 40rem) {
		.calculator {
			padding: 0 var(--rt-space-4) var(--rt-space-7);
		}
	}
</style>

<script>
	import PriceSlider from './PriceSlider.svelte';
	import MakeItWork from './MakeItWork.svelte';
	import { canMakeItWork, offersWork } from '#lib/calculators/makeItWork.js';
	import {
		dealReturn,
		dealWorks,
		meetsGoal,
		returnNow,
		ruleFor
	} from '#lib/calculators/priceSlider.js';

	let {
		calculator,
		values = $bindable(),
		fixable = canMakeItWork(calculator),
		ready = true,
		elite = false,
		runs = 0,
		startsElsewhere = false,
		adjust = (next) => next
	} = $props();

	let goal = $state(null);
	let maker = $state();

	export const launch = () => maker?.launch();

	const sharesGoal = $derived(fixable && calculator.id !== 'flip');
	const rule = $derived(
		sharesGoal ? (goal === null ? '' : `earn ${goal}% on price alone`) : ruleFor(calculator)
	);
	const offered = $derived(
		!startsElsewhere && offersWork(returnNow(calculator, values), dealWorks(calculator, values))
	);
	const works = (calc, next) => (sharesGoal ? meetsGoal(calc, next, goal) : dealWorks(calc, next));
</script>

<div class="fix-deal">
	{#if ready}
		<PriceSlider
			{calculator}
			bind:values
			{adjust}
			{rule}
			{works}
			measure={sharesGoal ? dealReturn : undefined}
		/>
	{/if}
	{#if fixable}
		<MakeItWork
			bind:this={maker}
			{calculator}
			bind:values
			bind:target={goal}
			{elite}
			{runs}
			{offered}
		/>
	{/if}
</div>

<style>
	.fix-deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
</style>

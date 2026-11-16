<script>
	import Calculator from '#lib/components/Calculator/Calculator.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { findCalculator } from '#lib/components/Calculator/calculators.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { useMeter } from '#lib/meter.js';
	import { readIntent, pitchFor } from '#lib/intent.js';

	let { data } = $props();

	const calculator = $derived(findCalculator(data.id));
	const blank = (c) => Object.fromEntries(c.steps.map((s) => [s.key, '']));

	let stepping = $state(true);
	let step = $state(0);
	let values = $state({});
	let runs = $state(0);
	let helping = $state(false);
	let answers = $state([]);
	let gate = $state(null);
	const intent = $derived(gate ? readIntent() : null);

	const ctx = useClerkContext();

	async function meterRun() {
		const result = await useMeter('calculator', crypto.randomUUID(), {
			signedIn: !!ctx.auth.userId
		});
		gate = result.allowed ? null : result;
		if (gate) helping = false;
		return true;
	}

	// A home's "Run my numbers" (the map's listing detail) links here with ?price=&rent=, so
	// the questions it already knows the answer to start filled in. Only plain numbers count.
	const prefill = (c) =>
		Object.fromEntries(
			c.steps
				.map((s) => [s.key, page.url.searchParams.get(s.key)])
				.filter(([, v]) => v && /^\d+(\.\d+)?$/.test(v))
		);

	// Moving between calculators starts the new one from its first question.
	$effect.pre(() => {
		values = { ...blank(calculator), ...prefill(calculator) };
		stepping = true;
		step = 0;
		runs = 0;
		helping = false;
		answers = [];
		gate = null;
	});
</script>

<svelte:head>
	<title>{calculator.name} calculator · RealTalk</title>
</svelte:head>

<div class="calculator">
	{#key calculator.id}
		<Calculator
			{calculator}
			section="Analyze"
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
			onrun={meterRun}
			locked={!!gate}
		>
			{#snippet upsell()}
				<Paywall
					reason="{gate.used} deals checked this month"
					title={pitchFor(intent, 'See every line behind your number')}
					note="Your number is above. Plus shows every cost behind it and checks every deal after this one. One flat price, no per-door fees. Free keeps working, and you can cancel in one click."
					ctaLabel="See RealTalk Plus"
					links={gate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
					oncta={() => goto('/membership')}
				/>
			{/snippet}
		</Calculator>
	{/key}
</div>

<style>
	.calculator {
		padding: 0 1rem 4rem;
	}
</style>

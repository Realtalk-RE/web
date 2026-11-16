<script>
	/**
	 * One calculator — canvas artboards N4a / N4b on a real page, for any calculator on the
	 * Analyze tab (cash flow, cap rate, BRRRR, DSCR, house hack, flip). Starts on the first
	 * question with nothing filled in. Posting a result to a forum, and saving runs, wait on the
	 * forums API and run history, so the Post panel is left out (no `onpost`) rather than faked.
	 *
	 * Each run counts toward the free meter (4 a month, ENG-699). Past it, the result stays
	 * hidden and the Paywall card (canvas N0) offers RealTalk Plus — and Sign in when signed out.
	 */
	import Calculator from '#lib/components/Calculator/Calculator.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { findCalculator } from '#lib/components/Calculator/calculators.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { useMeter } from '#lib/meter.js';

	let { data } = $props();

	const calculator = $derived(findCalculator(data.id));
	const blank = (c) => Object.fromEntries(c.steps.map((s) => [s.key, '']));

	let stepping = $state(true);
	let step = $state(0);
	let values = $state({});
	let runs = $state(0);
	let helping = $state(false);
	let answers = $state([]);
	let gate = $state(null); // the meter's answer when a run was refused

	const ctx = useClerkContext();

	async function meterRun() {
		const result = await useMeter('calculator', crypto.randomUUID(), {
			signedIn: !!ctx.auth.userId
		});
		gate = result.allowed ? null : result;
		return result.allowed;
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
		/>
	{/key}

	{#if gate}
		<div class="calculator__paywall">
			<Paywall
				reason="You’ve used your {gate.limit} free calculator runs this month"
				title="Run every deal with RealTalk Plus"
				note="One flat price, no per-door fees, cancel in one click."
				ctaLabel="See RealTalk Plus"
				links={gate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
				oncta={() => goto('/membership')}
			/>
		</div>
	{/if}
</div>

<style>
	.calculator {
		padding: 0 1rem 4rem;
	}
	.calculator__paywall {
		max-width: 47.5rem;
		margin: 1.5rem auto 0;
	}
</style>

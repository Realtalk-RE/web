<script>
	import Calculator from '#lib/components/Calculator/Calculator.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { findCalculator } from '#lib/calculators/index.js';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { useMeter } from '#lib/meter.js';
	import { readIntent, pitchFor } from '#lib/intent.js';
	import { userPlace } from '#lib/place.svelte.js';
	import { loadMembershipPrices } from '#lib/membershipPrices.js';
	import { usePlusOffer } from '#lib/plusOffer.svelte.js';
	import * as forums from '#lib/forums/api.js';

	let { data } = $props();

	const calculator = $derived(findCalculator(data.id));
	const blank = (c) => Object.fromEntries(c.steps.map((s) => [s.key, s.default ?? '']));

	let stepping = $state(true);
	let step = $state(0);
	let values = $state({});
	let runs = $state(0);
	let helping = $state(false);
	let answers = $state([]);
	let gate = $state(null);
	const intent = $derived(gate ? readIntent() : null);
	const locateLabel = $derived(
		intent || userPlace.place || userPlace.status === 'denied'
			? ''
			: userPlace.status === 'asking'
				? 'Finding your town…'
				: 'Use my location for local picks'
	);
	let prices = $state(null);

	$effect(() => {
		if (gate && !prices)
			loadMembershipPrices().then(
				(p) => (prices = p),
				() => {}
			);
		if (gate) offer.load();
	});

	const ctx = useClerkContext();
	const offer = usePlusOffer(() => !!ctx.auth.userId);

	const POSTABLE = new Set(['cash-flow']);
	const CALC_KEYS = ['price', 'down', 'rate', 'rent', 'tax', 'ins'];

	async function postReceipt(note) {
		if (!ctx.auth.userId) {
			goto('/auth');
			return false;
		}
		await forums.ensureProfile();
		const calculation = Object.fromEntries(CALC_KEYS.map((k) => [k, values[k] ?? '']));
		await forums.createPost(
			forums.toCreateRequest({
				category: 'single-family',
				body: note.trim() || `Ran the numbers on this one. Check my math?`,
				sentiment: '',
				embed: { kind: 'calculation', calculation }
			})
		);
		return true;
	}

	async function meterRun() {
		const result = await useMeter('calculator', crypto.randomUUID(), {
			signedIn: !!ctx.auth.userId
		});
		gate = result.allowed ? null : result;
		if (gate) helping = false;
		return true;
	}

	const prefill = (c) =>
		Object.fromEntries(
			c.steps
				.map((s) => [s.key, page.url.searchParams.get(s.key)])
				.filter(([, v]) => v && /^\d+(\.\d+)?$/.test(v))
		);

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
			onpost={POSTABLE.has(calculator.id) ? postReceipt : undefined}
			forumName="Single-family"
			sourcesHref="/trust"
			locked={!!gate}
		>
			{#snippet upsell()}
				<Paywall
					progress={{ used: gate.used, limit: gate.limit, noun: 'deal checks' }}
					title={pitchFor(intent, 'See every line behind your number', userPlace.place)}
					{locateLabel}
					onlocate={() => userPlace.request()}
					note="Plus shows every cost behind your number and checks every deal after this one."
					benefits={offer.benefits}
					plans={offer.plans}
					busy={offer.busy}
					terms={offer.terms}
					ctaLabel="See RealTalk Plus"
					links={gate.signedIn ? [] : [{ label: 'Sign in', href: '/auth' }]}
					oncta={() => openPlans()}
					oncheckout={offer.checkout}
				/>
			{/snippet}
		</Calculator>
	{/key}
</div>

<style>
	.calculator {
		padding: 0 var(--rt-space-6) var(--rt-space-8);
	}
	@media (max-width: 40rem) {
		.calculator {
			padding: 0 var(--rt-space-4) var(--rt-space-7);
		}
	}
</style>

<script>
	import { onMount, tick, untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import {
		FREE_TRIES,
		SUGGESTED_GROWTH,
		explain,
		goalsFor,
		headline,
		makeItWork,
		standing,
		want,
		triesUsed,
		useTry
	} from '#lib/calculators/makeItWork.js';
	import { PLAN_QUESTIONS, hasPlan, makePlan } from '#lib/calculators/makeItWorkPlan.js';

	let { calculator, values = $bindable(), elite = false, runs = 0 } = $props();

	let open = $state(false);
	const goals = $derived(goalsFor(calculator));
	let kind = $state('');
	const goalNow = $derived(goals.find((g) => g.id === kind) ?? goals[0]);
	const flip = $derived(calculator.id === 'flip');
	const leverWords = $derived(
		flip
			? 'purchase price, rehab, loan costs and costs to sell'
			: 'offer price, rate buydown and rent'
	);
	let goal = $state('');
	let growth = $state('');
	let answer = $state(null);
	let plan = $state(null);
	let yes = $state({});
	let typed = $state(
		Object.fromEntries(
			PLAN_QUESTIONS.map((q) => [q.id, Object.fromEntries(q.fields.map((f) => [f.key, '']))])
		)
	);
	let off = $state({});
	let original = $state(null);
	let tried = $state('');
	let panel = $state();
	let used = $state(0);
	let walled = $state(false);
	let applied = '';

	onMount(() => (used = triesUsed()));

	const growthNow = $derived(Number(cleanNumber(growth)) || SUGGESTED_GROWTH);
	const now = $derived(standing(calculator, original ?? values, { growth: growthNow }));
	const left = $derived(Math.max(0, FREE_TRIES - used));
	const tryWord = (n) => `${n} free ${n === 1 ? 'try' : 'tries'}`;

	async function start() {
		if (!elite && left === 0) {
			walled = true;
			await tick();
			panel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}
		if (!elite) used = useTry();
		open = true;
		solve();
		await tick();
		panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		panel?.querySelector('input')?.focus({ preventScroll: true });
	}

	function pickKind(id) {
		kind = id;
		goal = '';
		solve();
	}

	function solve() {
		const target = Number(cleanNumber(goal)) || goalNow.suggest;
		answer = makeItWork(calculator, original ?? values, {
			kind: goalNow.id,
			target,
			growth: growthNow
		});
		plan =
			hasPlan(calculator, goalNow.id) && !answer.done
				? makePlan(calculator, original ?? values, { target, yes, typed, off })
				: null;
	}

	function sayYes(id, on) {
		yes[id] = on;
		solve();
	}

	function switchStep(id, on) {
		if (id in typed) yes[id] = on;
		else off[id] = !on;
		solve();
	}

	const percent = (v) => `${Number.isFinite(v) ? v.toFixed(1) : '0'}%`;
	const gained = (step) =>
		step.on ? `${step.gain < 0 ? '−' : '+'}${percent(Math.abs(step.gain))}` : 'Off';
	const planLever = $derived(
		plan && { key: 'plan', value: JSON.stringify(plan.set), set: plan.set }
	);
	const planTried = $derived(!!planLever && tried === `plan:${planLever.value}`);

	function solveOnEnter(e) {
		if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
		e.preventDefault();
		e.stopPropagation();
		solve();
	}

	function tryIt(lever) {
		if (!original) original = { ...values };
		const set = lever.set ?? { [lever.key]: lever.value };
		const next = {
			...original,
			...Object.fromEntries(Object.entries(set).map(([k, v]) => [k, String(v)]))
		};
		applied = JSON.stringify(next);
		values = next;
		tried = `${lever.key}:${lever.value}`;
	}

	function rerun() {
		applied = '';
		original = null;
		tried = '';
		if (open && !walled) solve();
	}

	$effect(() => {
		const seen = JSON.stringify(values);
		untrack(() => {
			if (applied && seen === applied) return;
			rerun();
		});
	});

	$effect(() => {
		if (runs) untrack(rerun);
	});

	function undo() {
		if (original) values = { ...original };
		original = null;
		tried = '';
	}
</script>

{#if walled}
	<div class="miw__wall" bind:this={panel}>
		<Paywall
			reason="You’ve used your {tryWord(FREE_TRIES)}"
			title="Keep making deals work with Elite"
			note="Name the return you want on any rental and see the offer price, rate buydown and rent that get you there."
			benefits={[
				'Make it work on every rental calculator',
				'Try each change on your numbers in one click',
				'Everything in Pro'
			]}
			ctaLabel="See Elite"
			oncta={() => openPlans()}
			level={3}
		/>
		<Button variant="ghost" size="compact" onclick={() => (walled = false)}>Not now</Button>
	</div>
{:else if !open}
	<section class="miw miw--start" aria-labelledby="miw-start-title">
		<div class="miw__head">
			<span class="miw__badge"><Icon name="sliders" size={20} stroke={1.75} /></span>
			<div class="miw__words">
				<h2 id="miw-start-title">
					{headline(calculator, now)}
				</h2>
				<p>We’ll show the {leverWords} that get you to your number.</p>
			</div>
		</div>
		<div class="miw__go">
			{#if elite}
				<Button variant="primary" onclick={start}>Make it work!</Button>
			{:else if left > 0}
				<Button variant="primary" onclick={start}>Make it work!</Button>
				<Tag kind="accent" label="{tryWord(left)} left" />
			{:else}
				<Button variant="primary" onclick={start}
					><Icon name="lock" size={18} /> Make it work!</Button
				>
				<Tag kind="plain" label="Elite" />
			{/if}
		</div>
	</section>
{:else}
	<section class="miw" aria-labelledby="miw-title" bind:this={panel}>
		<div class="miw__head">
			<span class="miw__badge"><Icon name="sliders" size={20} stroke={1.75} /></span>
			<div class="miw__words">
				<h2 id="miw-title">
					Make it work!
					{#if elite}
						<span class="miw__tier">Elite</span>
					{:else}
						<Tag kind="accent" label={left ? `${tryWord(left)} left` : 'Last free try'} />
					{/if}
				</h2>
				<p>
					Pick the {flip ? 'profit' : 'return'} you want. We’ll work out the {leverWords} that get you
					there.
				</p>
			</div>
		</div>

		<SegmentedControl
			label="Return on"
			options={goals.map((g) => ({ id: g.id, label: g.label }))}
			active={goalNow.id}
			onchange={pickKind}
		/>
		<p class="miw__note">
			{explain(calculator, goalNow.id, now)}
		</p>

		<form
			class="miw__goal"
			onsubmit={(e) => {
				e.preventDefault();
				solve();
			}}
			onkeydowncapture={solveOnEnter}
		>
			<Input
				label={goalNow.unit === '$' ? 'Profit you want ($)' : 'Return you want (%)'}
				placeholder={goalNow.unit === '$'
					? goalNow.suggest.toLocaleString('en-US')
					: String(goalNow.suggest)}
				bind:value={goal}
				inputmode="decimal"
			/>
			{#if goalNow.id === 'equity'}
				<Input
					label="Appreciation a year (%)"
					placeholder={String(SUGGESTED_GROWTH)}
					bind:value={growth}
					inputmode="decimal"
				/>
			{/if}
			<Button variant="primary" type="submit">Show me</Button>
		</form>

		{#if plan}
			<div class="miw__answer">
				<h3>What’s possible here?</h3>
				{#each PLAN_QUESTIONS as q (q.id)}
					<Toggle
						title={q.title}
						subtitle={q.subtitle}
						checked={!!yes[q.id]}
						onchange={(on) => sayYes(q.id, on)}
					/>
					{#if yes[q.id]}
						<div class="miw__fields" oninput={solve}>
							{#each q.fields as f (f.key)}
								<Input
									label={f.label}
									placeholder={f.suggest ? f.suggest.toLocaleString('en-US') : ''}
									bind:value={typed[q.id][f.key]}
									inputmode="decimal"
								/>
							{/each}
						</div>
						{#if q.help}<p>{q.help}</p>{/if}
					{/if}
				{/each}
			</div>
			<div class="miw__answer" aria-live="polite">
				<h3>
					{plan.met
						? `Your plan to earn ${plan.target}% cash on cash:`
						: `The closest this plan gets is ${percent(plan.earns)}:`}
				</h3>
				<ul class="miw__plan">
					{#each plan.steps as step (step.id)}
						<li>
							<Toggle
								title={step.title}
								subtitle={step.on ? step.note : ''}
								checked={step.on}
								onchange={(on) => switchStep(step.id, on)}
							/>
							<span class="miw__change"><strong>{gained(step)}</strong></span>
						</li>
					{/each}
				</ul>
				<p>
					Today it earns {percent(plan.start)}. With this plan it earns {percent(plan.earns)}.
				</p>
				{#if planTried}
					<span class="miw__on"><Icon name="check" size={16} /> In your numbers</span>
				{:else if Object.keys(plan.set).length}
					<Button variant="primary" onclick={() => tryIt(planLever)}>Try it</Button>
				{/if}
				{#if plan.waiting.length || plan.notes.length || !plan.met}
					<ul class="miw__tips">
						{#each [...plan.waiting, ...plan.notes] as note (note)}
							<li>{note}</li>
						{/each}
						{#if !plan.met}
							<li>Turn on another step, try a lower goal, or pass on this one.</li>
						{/if}
					</ul>
				{/if}
				{#if original}
					<Button variant="link" onclick={undo}>Back to my numbers</Button>
				{/if}
			</div>
		{:else if answer}
			<div class="miw__answer" aria-live="polite">
				{#if answer.done}
					<h3>You’re already there</h3>
				{:else if answer.levers[0]?.key === 'together'}
					<h3>{want(answer.kind, answer.target)}:</h3>
				{:else}
					<h3>
						{want(answer.kind, answer.target)}, change any one of these:
					</h3>
				{/if}
				{#if answer.levers.length}
					<ul class="miw__levers">
						{#each answer.levers as lever (lever.key)}
							<li class:miw__lever--on={tried === `${lever.key}:${lever.value}`}>
								<span class="miw__label">
									{lever.label}
									{#if lever.note}<small>{lever.note}</small>{/if}
								</span>
								<span class="miw__change">
									{#if lever.from}<s>{lever.from}</s>{/if}
									<strong>{lever.to}</strong>
								</span>
								{#if tried === `${lever.key}:${lever.value}`}
									<span class="miw__on"><Icon name="check" size={16} /> In your numbers</span>
								{:else}
									<Button variant="outline" size="compact" onclick={() => tryIt(lever)}>
										Try it
									</Button>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
				<h3>How to get there</h3>
				<ul class="miw__tips">
					{#each answer.tips as tip (tip)}
						<li>{tip}</li>
					{/each}
				</ul>
				{#if original}
					<Button variant="link" onclick={undo}>Back to my numbers</Button>
				{/if}
			</div>
		{/if}
	</section>
{/if}

<style>
	.miw {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: var(--rt-width-read);
		margin: 1.5rem auto 0;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen-tint), var(--rt-paper);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-blue) 25%, transparent);
	}
	.miw__head {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.miw__badge {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.miw__words {
		min-width: 0;
	}
	.miw h2 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.miw__tier {
		padding: 0.125rem 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.miw p,
	.miw__note,
	.miw__tips {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.miw__goal {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.miw__goal > :global(.rt-input) {
		flex: 1;
		min-width: 12rem;
	}
	.miw__answer {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
	}
	.miw h3 {
		margin: 0;
		font-size: inherit;
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.miw__levers {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.miw__levers li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		gap: 0.75rem;
		padding: var(--rt-space-3) 0.75rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.miw__levers li.miw__lever--on {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.miw__plan {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.miw__plan li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: 0.75rem;
	}
	.miw__fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.5rem;
		width: 100%;
	}
	.miw__label {
		display: flex;
		flex-direction: column;
		color: var(--rt-ink);
	}
	.miw__label small {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.miw--start {
		box-shadow:
			inset 0 0 0 2px var(--rt-blue),
			var(--rt-shadow-lift);
	}
	.miw--start h2 {
		display: block;
		color: var(--rt-ink);
	}
	.miw__go {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	.miw__wall {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		max-width: var(--rt-width-read);
		margin: 1.5rem auto 0;
	}
	.miw__change {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
	}
	.miw__change s {
		color: var(--rt-ink-2);
	}
	.miw__change strong {
		color: var(--rt-blue-text);
	}
	.miw__on {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-title-weight);
		color: var(--rt-up);
	}
	.miw__tips {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-left: var(--rt-space-5);
		color: var(--rt-ink);
	}
	@media (max-width: 40rem) {
		.miw {
			padding: 1rem;
		}
		.miw__levers li {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.miw__levers li > :last-child {
			grid-column: 1 / -1;
			justify-self: start;
		}
	}
</style>

<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { GOALS, SUGGESTED_GROWTH, makeItWork, returns } from '#lib/calculators/makeItWork.js';

	/** "Make it work" under a rental's result: pick the return you want, see what has to change. */
	let { calculator, values = $bindable(), elite = false } = $props();

	let open = $state(false);
	let kind = $state('cash');
	let goal = $state('');
	let growth = $state('');
	let answer = $state(null);
	let original = $state(null);
	let tried = $state('');
	let panel = $state();

	const money = (v) => formatValue(v, 'money');
	const pct = (v) => `${Number.isFinite(v) ? v.toFixed(1) : '0'}%`;
	const growthNow = $derived(Number(cleanNumber(growth)) || SUGGESTED_GROWTH);
	const now = $derived(returns(calculator, original ?? values, { growth: growthNow }));

	async function start() {
		if (!elite) return openPlans();
		open = true;
		await tick();
		panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		panel?.querySelector('input')?.focus({ preventScroll: true });
	}

	function pickKind(id) {
		kind = id;
		answer = null;
	}

	function solve() {
		const target = Number(cleanNumber(goal)) || GOALS[kind].suggest;
		answer = makeItWork(calculator, original ?? values, { kind, target, growth: growthNow });
	}

	function tryIt(lever) {
		if (!original) original = { ...values };
		values = { ...original, [lever.key]: String(lever.value) };
		tried = `${lever.key}:${lever.value}`;
	}

	function undo() {
		if (original) values = { ...original };
		original = null;
		tried = '';
	}
</script>

{#if !open}
	<div class="miw__start">
		<Button variant="primary" onclick={start}>
			<Icon name={elite ? 'sliders' : 'lock'} size={18} /> Make it work
		</Button>
		<p>Tell us the return you want and we’ll show what to change in your offer.</p>
	</div>
{:else}
	<section class="miw" aria-labelledby="miw-title" bind:this={panel}>
		<div class="miw__head">
			<span class="miw__badge"><Icon name="sliders" size={20} stroke={1.75} /></span>
			<div class="miw__words">
				<h2 id="miw-title">Make it work <span class="miw__tier">Elite</span></h2>
				<p>Pick the return you want. We’ll work out the price, rate and rent that get you there.</p>
			</div>
		</div>

		<SegmentedControl
			label="Return on"
			options={Object.entries(GOALS).map(([id, g]) => ({ id, label: g.label }))}
			active={kind}
			onchange={pickKind}
		/>
		<p class="miw__note">
			{#if kind === 'cash'}
				Cash flow return is a year of cash flow ÷ the cash you put in (down payment, 3% closing and
				any points). Right now: <b>{pct(now.cash)}</b> on {money(now.cashIn)}.
			{:else}
				Equity return is a year of appreciation plus the loan you pay down ÷ the cash you put in.
				Right now: <b>{pct(now.equity)}</b>, about {money(now.equityGain)} on {money(now.cashIn)}.
			{/if}
		</p>

		<form
			class="miw__goal"
			onsubmit={(e) => {
				e.preventDefault();
				solve();
			}}
			onkeydowncapture={(e) => {
				// The design-system Input moves to the next box on Enter; here Enter means Show me.
				if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
				e.preventDefault();
				e.stopPropagation();
				solve();
			}}
		>
			<Input
				label="Return you want (%)"
				placeholder={String(GOALS[kind].suggest)}
				bind:value={goal}
				inputmode="decimal"
			/>
			{#if kind === 'equity'}
				<Input
					label="Appreciation a year (%)"
					placeholder={String(SUGGESTED_GROWTH)}
					bind:value={growth}
					inputmode="decimal"
				/>
			{/if}
			<Button variant="primary" type="submit">Show me</Button>
		</form>

		{#if answer}
			<div class="miw__answer" aria-live="polite">
				{#if answer.done}
					<h3>You’re already there</h3>
				{:else}
					<h3>
						To earn {answer.target}% {kind === 'cash' ? 'cash on cash' : 'a year in equity'}, change
						any one of these:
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
		max-width: 40rem;
		margin: 1.5rem auto 0;
		padding: 1.25rem;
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
		border-radius: 999px;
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
		padding: 0.625rem 0.75rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.miw__levers li.miw__lever--on {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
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
	.miw__start {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		margin: 1.5rem auto 0;
		text-align: center;
	}
	.miw__start p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.miw__note b {
		color: var(--rt-ink);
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
		gap: 0.375rem;
		padding-left: 1.25rem;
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

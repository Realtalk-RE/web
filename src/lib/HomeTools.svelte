<script>
	import { goto } from '$app/navigation';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { parseDeal } from '#lib/components/Calculator/dealParse.js';

	let { show = ['numbers', 'portfolio'] } = $props();

	const CASH_FLOW_FIELDS = ['price', 'down', 'rate', 'rent', 'tax', 'ins'];
	const DEAL_EXAMPLE = '3 bed in Phoenix, asking 320k, 20% down at 6.5%, rents for 2,400';

	let deal = $state('');
	let dealError = $state('');

	function runDeal() {
		const { values } = parseDeal(deal);
		if (!Number(values.price)) {
			dealError = 'We need a price to start. Try “asking 320k”.';
			return;
		}
		const params = new URLSearchParams(
			CASH_FLOW_FIELDS.filter((key) => values[key]).map((key) => [key, values[key]])
		);
		goto(`/analyze/cash-flow?${params}`);
	}
</script>

<div class="tools">
	{#if show.includes('numbers')}
		<section class="tools__block" aria-label="Run the numbers">
			<SectionHead title="Run the numbers" level={3} href="/analyze" linkLabel="All calculators" />
			<form
				class="tools__deal"
				onsubmit={(e) => {
					e.preventDefault();
					runDeal();
				}}
			>
				<Input
					kind="text"
					label="Describe a deal"
					placeholder={DEAL_EXAMPLE}
					bind:value={deal}
					error={dealError}
				/>
				<Button variant="primary" type="submit" disabled={!deal.trim()}>Run the numbers</Button>
			</form>
		</section>
	{/if}

	{#if show.includes('portfolio')}
		<section class="tools__block" aria-label="Your portfolio">
			<SectionHead title="Your portfolio" level={3} href="/portfolio" linkLabel="Open" />
			<p class="tools__copy">Add your doors, track what they’re worth and see them on a chart.</p>
			<Button variant="secondary" href="/portfolio">Build your portfolio</Button>
		</section>
	{/if}
</div>

<style>
	.tools {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.tools__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.tools__block + .tools__block {
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.tools__deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.tools__copy {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>

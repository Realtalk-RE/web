<script>
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { calculators } from '#lib/calculators/index.js';
	import { parseDeal } from '#lib/components/Calculator/dealParse.js';

	const EXAMPLE = '3 bed in Phoenix, asking 320k, 20% down at 6.5%, rents for 2,400';
	const CASH_FLOW_FIELDS = ['price', 'down', 'rate', 'rent', 'tax', 'ins'];

	let description = $state('');
	let error = $state('');

	function runDeal() {
		const { values } = parseDeal(description);
		if (!Number(values.price)) {
			error = 'We need a price to start. Try “asking 320k”.';
			return;
		}
		const params = new URLSearchParams(
			CASH_FLOW_FIELDS.filter((key) => values[key]).map((key) => [key, values[key]])
		);
		goto(`/analyze/cash-flow?${params}`);
	}

	function useExample() {
		description = EXAMPLE;
		error = '';
	}
</script>

<svelte:head>
	<title>Analyze · RealTalk</title>
</svelte:head>

<PageSheet title="Analyze" intro="Start with a deal. We’ll run the numbers from there.">
	<Card padding="1.5rem">
		<form
			class="analyze__deal"
			onsubmit={(e) => {
				e.preventDefault();
				runDeal();
			}}
		>
			<Input
				kind="multiline"
				rows={3}
				label="Describe the deal"
				placeholder={EXAMPLE}
				bind:value={description}
				{error}
			/>
			<div class="analyze__actions">
				<Button variant="primary" type="submit" disabled={!description.trim()}>
					Run the numbers
				</Button>
				<Button variant="link" type="button" onclick={useExample}>Try an example</Button>
			</div>
		</form>
	</Card>

	<section class="analyze__more">
		<SectionHead title="Or pick a calculator" level={2} />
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
	</section>
</PageSheet>

<style>
	.analyze__deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.analyze__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.analyze__more {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.analyze__more :global(.rt-section-head) {
		padding: 0;
	}
	.analyze__calculators {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: var(--rt-space-4);
	}
	@media (max-width: 767px) {
		.analyze__more {
			gap: var(--rt-space-5);
		}
		.analyze__calculators {
			gap: var(--rt-space-4);
		}
	}
</style>

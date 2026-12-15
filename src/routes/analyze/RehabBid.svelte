<script>
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { fetchLaborCost } from '#lib/calculators/laborCost.js';
	import { addressKey, listSaved, setSavedBid } from '#lib/calculators/savedProperties.js';
	import {
		bidAsText,
		bidDateLabel,
		bidMoney,
		buildBid,
		DEFAULT_CONTINGENCY,
		resolveLaborIndex,
		todayIso
	} from '#lib/calculators/rehabBid.js';

	let { calculator, values } = $props();

	const date = todayIso();

	let open = $state(false);
	let address = $state(page.url.searchParams.get('address') ?? '');
	let contingency = $state('');
	let localIndex = $state(null);
	let deals = $state([]);
	let printing = $state(false);
	let copied = $state(false);
	let saved = $state(false);

	onMount(() => {
		deals = listSaved();
	});

	$effect(() => {
		const zip = values.zip;
		let live = true;
		localIndex = null;
		fetchLaborCost(zip).then((found) => {
			if (live) localIndex = found?.index ?? null;
		});
		return () => {
			live = false;
		};
	});

	const nationalFigures = $derived(calculator.figures({ ...values, labor: '' }));
	const bid = $derived(
		buildBid({
			jobs: nationalFigures.jobs,
			allowances: nationalFigures.extras,
			laborIndex: resolveLaborIndex(values.labor, localIndex),
			contingencyPercent: contingency === '' ? values.contingency : contingency,
			address,
			date
		})
	);
	const deal = $derived(
		addressKey(address) ? deals.find((p) => addressKey(p.address) === addressKey(address)) : null
	);

	async function print() {
		printing = true;
		await tick();
		window.print();
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(bidAsText(bid));
			copied = true;
		} catch {
			copied = false;
		}
	}

	function saveToDeal() {
		deals = setSavedBid(deal.address, bid);
		saved = true;
	}

	$effect(() => {
		void bid;
		copied = false;
		saved = false;
	});
</script>

<svelte:window onafterprint={() => (printing = false)} />

<section class="rehab-bid" aria-label="Rehab bid">
	{#if !open}
		<Button variant="outline" onclick={() => (open = true)}>
			<Icon name="receipt" size={18} /> Create a bid
		</Button>
		<p>Turn this budget into a scope of work you can print, save as a PDF or send.</p>
	{:else}
		<div class="rehab-bid__controls">
			<Input
				label="Property address"
				placeholder="12 Elm St, Mesa, AZ 85201"
				bind:value={address}
			/>
			<Input
				label="Contingency %"
				placeholder={String(DEFAULT_CONTINGENCY)}
				inputmode="decimal"
				bind:value={contingency}
			/>
		</div>

		<article class="rehab-bid__paper" class:rehab-bid__paper--printing={printing}>
			<header class="rehab-bid__head">
				<h2>Rehab bid</h2>
				{#if bid.address}<p>{bid.address}</p>{/if}
				<p>{bidDateLabel(bid.date)}</p>
			</header>
			<table>
				<thead>
					<tr>
						<th scope="col">Scope of work</th>
						<th scope="col">Materials</th>
						<th scope="col">Labor</th>
						<th scope="col">Total</th>
					</tr>
				</thead>
				<tbody>
					{#each bid.lines as line (line.name)}
						<tr>
							<th scope="row">{line.name}</th>
							<td>{bidMoney(line.material)}</td>
							<td>{bidMoney(line.labor)}</td>
							<td>{bidMoney(line.total)}</td>
						</tr>
					{/each}
					{#each bid.allowances as item (item.name)}
						<tr>
							<th scope="row">{item.name}</th>
							<td></td>
							<td></td>
							<td>{bidMoney(item.amount)}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr>
						<th scope="row" colspan="3">Subtotal</th>
						<td>{bidMoney(bid.subtotal)}</td>
					</tr>
					<tr>
						<th scope="row" colspan="3">Contingency · {bid.contingencyPercent}%</th>
						<td>{bidMoney(bid.contingency)}</td>
					</tr>
					<tr class="rehab-bid__total">
						<th scope="row" colspan="3">Total</th>
						<td>{bidMoney(bid.total)}</td>
					</tr>
				</tfoot>
			</table>
			<p class="rehab-bid__note">
				{bid.laborAssumed
					? 'Labor uses the national average. Add a ZIP code to use local contractor pay.'
					: `Labor is ${bid.laborIndex}% of the national average.`}
				Materials are retail prices, so get at least two local bids before you commit.
			</p>
		</article>

		<div class="rehab-bid__actions">
			<Button variant="primary" onclick={print}>
				<Icon name="download" size={18} /> Print or save as PDF
			</Button>
			<Button variant="outline" onclick={copy}>
				<Icon name={copied ? 'check' : 'sheet'} size={18} />
				{copied ? 'Copied' : 'Copy as text'}
			</Button>
			{#if deal}
				<Button variant="outline" onclick={saveToDeal}>
					<Icon name={saved ? 'check' : 'bookmark'} size={18} />
					{saved ? 'Saved to your deal' : 'Save to this deal'}
				</Button>
			{/if}
			<Button variant="ghost" onclick={() => (open = false)}>Close</Button>
		</div>
		{#if bid.address && !deal}
			<p class="rehab-bid__hint">
				Save this property to your deals and you can keep the bid with it.
			</p>
		{/if}
	{/if}
</section>

<style>
	.rehab-bid {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		max-width: var(--rt-width-read);
		margin: var(--rt-space-5) auto 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rehab-bid p {
		margin: 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.rehab-bid :global(.rt-button) {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rehab-bid__controls {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		gap: var(--rt-space-3);
		width: 100%;
	}
	.rehab-bid__paper {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		text-align: left;
	}
	.rehab-bid__head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.rehab-bid__head p {
		text-align: left;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
		text-align: right;
		font-weight: inherit;
	}
	th:first-child,
	th[scope='row'] {
		text-align: left;
	}
	thead th {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	tbody th {
		padding-right: var(--rt-space-3);
	}
	tfoot th,
	tfoot td {
		border-bottom: 0;
	}
	.rehab-bid__total th,
	.rehab-bid__total td {
		font-weight: var(--rt-title-weight);
		border-top: 1px solid var(--rt-ink);
	}
	.rehab-bid p.rehab-bid__note {
		text-align: left;
	}
	.rehab-bid__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--rt-space-2);
	}
	@media (max-width: 767px) {
		.rehab-bid__controls {
			grid-template-columns: minmax(0, 1fr);
		}
		.rehab-bid__paper {
			padding: var(--rt-space-4);
		}
		table {
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
	}
	@media print {
		:global(body:has(.rehab-bid__paper--printing) .rt-receipt-printer__paper) {
			display: none;
		}
		.rehab-bid__paper--printing,
		.rehab-bid__paper--printing :global(*) {
			visibility: visible;
		}
		.rehab-bid__paper--printing {
			position: absolute;
			inset: 0 auto auto 0;
			width: 100%;
			box-shadow: none;
		}
	}
</style>

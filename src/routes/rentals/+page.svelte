<script>
	/**
	 * My rentals — the Doors view (canvas artboards 05, 09 and 12 together): your totals
	 * (StatStrip), each property and what it clears a month (PortfolioList), and last month's
	 * books in plain English (MonthlyRecap), checked against the bank. Accounts and bank import
	 * aren't wired yet, so this shows a labeled sample and the "Bring your books" card (AdCard,
	 * artboard 05) explains how it will fill in.
	 */
	import PageSheet from '#lib/PageSheet.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import MonthlyRecap from '#lib/components/MonthlyRecap/MonthlyRecap.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { goto } from '$app/navigation';

	const ranch = '/design/homes/mesa-ranch.svg';
	const duplex = '/design/homes/indy-duplex.svg';

	let connectAsked = $state(false);
</script>

<svelte:head><title>My rentals · RealTalk</title></svelte:head>

<PageSheet title="My rentals" intro="Every door, what it clears, and books that match the bank.">
	<div class="rentals__sample"><Tag label="Sample portfolio" /></div>

	<div class="rentals__layout">
		<div class="rentals__column">
			<StatStrip
				stats={[
					{ label: 'Doors', value: '6' },
					{ label: 'Cash flow / mo', value: '+$1,840', tone: 'up' },
					{ label: 'Markets', value: '2' }
				]}
			/>
			<PortfolioList
				size={64}
				addLabel="Add a property"
				onadd={() => goto('/analyze/cash-flow')}
				properties={[
					{
						id: 'a',
						image: ranch,
						title: '3/2 ranch',
						city: 'Mesa',
						value: '+$310',
						tone: 'up',
						href: '/markets/PHX'
					},
					{
						id: 'b',
						image: duplex,
						title: 'Duplex',
						city: 'Tempe',
						value: '+$640',
						tone: 'up',
						href: '/markets/PHX'
					},
					{
						id: 'c',
						image: ranch,
						title: 'Fourplex',
						city: 'Mesa',
						value: '+$890',
						tone: 'up',
						href: '/markets/PHX'
					}
				]}
			/>
			<AdCard
				tiles={[
					{ icon: 'spreadsheet', tone: 'up' },
					{ icon: 'bank', tone: 'ink' }
				]}
				title="Bring your books"
				body="Import a spreadsheet or connect your bank. One flat price, no per-door fees."
				actionLabel="Connect accounts"
				onaction={() => (connectAsked = true)}
			/>
			{#if connectAsked}
				<p class="rentals__meta" role="status">
					Bank and spreadsheet import open soon. Export always stays free.
				</p>
			{/if}
		</div>

		<div class="rentals__column">
			<MonthlyRecap
				avatarSrc="/design/people/dana_flips.svg"
				handle="dana_flips"
				verified
				meta="6 doors · posted Nov 1"
				period="My October · rent collected"
				total="$9,850"
				kept="+$1,840 kept after every bill"
				lines={[
					{ label: 'Rent collected', value: '+$9,850', source: 'Bank import · 6 deposits' },
					{ label: 'Mortgages', value: '−$6,120', source: 'Bank import · 4 payments' },
					{ label: 'Taxes and insurance', value: '−$1,250', source: 'Escrow statements' },
					{ label: 'Repairs', value: '−$640', source: '3 receipts · water heater, rekey, blinds' }
				]}
				check="Matches the bank to the cent · Oct 31, 2026"
			/>
		</div>
	</div>
</PageSheet>

<style>
	.rentals__layout {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 2rem;
		align-items: start;
	}
	.rentals__column {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.rentals__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>

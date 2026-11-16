<script>
	/** Canvas artboard 05 — Markets, profile, ads. Same content as the canvas. */
	import MarketMenu from '#lib/components/MarketMenu/MarketMenu.svelte';
	import PersonRow from '#lib/components/PersonRow/PersonRow.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';

	let market = $state('PHX');
</script>

<section class="board">
	<p class="board__no">05 · Markets, profile, ads</p>

	<div class="columns">
		<div class="column">
			<h2>Markets</h2>
			<MarketMenu
				current={market}
				onpick={(code) => (market = code)}
				markets={[
					{ code: 'PHX', name: 'Phoenix, AZ', note: 'Your home market' },
					{ code: 'AUS', name: 'Austin, TX', note: 'Most-discussed this week' },
					{ code: 'DFW', name: 'Dallas, TX', note: 'Short-term rentals' },
					{ code: 'IND', name: 'Indianapolis, IN', note: 'Cash-flow duplexes' }
				]}
			/>
		</div>

		<div class="column">
			<h2>Profile</h2>
			<PersonRow
				avatarSrc="/design/people/dana_flips.svg"
				name="Dana Morales"
				meta="dana_flips · 6 doors · PHX"
			/>
			<PortfolioList
				properties={[
					{ id: 'mesa', image: '/design/homes/mesa-ranch.svg', title: '3/2 ranch', city: 'Mesa' },
					{
						id: 'indy',
						image: '/design/homes/indy-duplex.svg',
						title: 'Duplex',
						city: 'Indianapolis'
					}
				]}
			/>
		</div>

		<div class="column">
			<h2>Ads</h2>
			<AdCard
				image="/design/homes/indy-duplex.svg"
				imageAlt="Duplex with trees on both sides"
				sponsor="Lender"
				title="DSCR quotes from three lenders, side by side"
				actionLabel="I’m interested"
			/>
			<AdCard
				tiles={[
					{ icon: 'spreadsheet', tone: 'up' },
					{ icon: 'bank', tone: 'ink' }
				]}
				title="Bring your books"
				body="Import a spreadsheet or connect your bank."
				actionLabel="Connect accounts"
			/>
		</div>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	h2 {
		margin: 3rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.columns {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 4rem;
		align-items: start;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
</style>

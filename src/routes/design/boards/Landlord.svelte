<script>
	/** Canvas artboard 12 — Landlord tools. Same content and state as the canvas. */
	import ManagerReview from '#lib/components/ManagerReview/ManagerReview.svelte';
	import MonthlyRecap from '#lib/components/MonthlyRecap/MonthlyRecap.svelte';
	import PriceReport from '#lib/components/PriceReport/PriceReport.svelte';
	import SpouseLink from '#lib/components/SpouseLink/SpouseLink.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;

	// [service, median, low, high, reports]
	const byZip = {
		'85204': [
			['Tenant screening', 35, 0, 55, 112],
			['Landlord insurance, yearly', 1140, 820, 1900, 64],
			['Plumber visit', 189, 95, 340, 88],
			['Turnover clean', 320, 180, 600, 57],
			['Rekey', 95, 60, 160, 41]
		],
		'85281': [
			['Tenant screening', 40, 0, 60, 97],
			['Landlord insurance, yearly', 1260, 900, 2100, 51],
			['Plumber visit', 205, 110, 380, 73],
			['Turnover clean', 360, 200, 650, 44],
			['Rekey', 110, 70, 180, 30]
		],
		'46201': [
			['Tenant screening', 30, 0, 45, 83],
			['Landlord insurance, yearly', 980, 700, 1500, 49],
			['Plumber visit', 165, 85, 300, 66],
			['Turnover clean', 260, 150, 480, 38],
			['Rekey', 85, 50, 140, 22]
		]
	};
	let zip = $state('85204');
	const prices = $derived(
		byZip[zip].map(([label, median, low, high, reports]) => ({ label, median, low, high, reports }))
	);
</script>

<section class="board">
	<p class="board__no">12 · Landlord tools</p>

	<div class="layout">
		<div class="stack">
			<div class="column">
				<h2>Property manager reviews</h2>
				<ManagerReview
					name="Desert Key Property Management"
					meta="Mesa, Tempe, Chandler · 8% of rent + fees"
					stats={[
						{ label: 'out of 5', value: '2.6' },
						{ label: 'months paid late', value: '1 in 3' },
						{ label: 'verified owners', value: '41' }
					]}
					ratings={[
						{ label: 'Pays owners on time', value: 2.1 },
						{ label: 'No surprise fees', value: 1.9 },
						{ label: 'Answers within a day', value: 3.4 },
						{ label: 'Finds good tenants', value: 3.0 }
					]}
					review={{
						avatarSrc: person('ravi_fourplex'),
						handle: 'ravi_fourplex',
						verified: true,
						context: '2 doors with them · 14 months',
						text: 'I had to remind them to send my money about every third month. A $95 “lease renewal fee” showed up with no warning.'
					}}
				/>
			</div>

			<div class="column">
				<h2>Monthly recap</h2>
				<MonthlyRecap
					avatarSrc={person('dana_flips')}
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
						{
							label: 'Repairs',
							value: '−$640',
							source: '3 receipts · water heater, rekey, blinds'
						}
					]}
					check="Matches the bank to the cent · Oct 31, 2026"
				/>
			</div>
		</div>

		<div class="column">
			<h2>What did you pay?</h2>
			<PriceReport
				zips={[
					{ id: '85204', label: 'Mesa 85204' },
					{ id: '85281', label: 'Tempe 85281' },
					{ id: '46201', label: 'Indy 46201' }
				]}
				bind:zip
				{prices}
				source="Member receipts and invoices · Nov 2026"
			/>
		</div>

		<div class="column">
			<h2>Spouse link</h2>
			<div class="phone">
				<SpouseLink
					senderName="Dana"
					senderAvatarSrc={person('dana_flips')}
					image="/design/homes/mesa-ranch.svg"
					imageAlt="Ranch house in Mesa"
					statement="This house would cost us about $196 a month."
					breakdown={[
						{ label: 'Rent coming in', value: '$2,450' },
						{ label: 'Loan, tax, insurance', value: '$2,277' },
						{ label: 'Saved for repairs', value: '$369' }
					]}
					caption="Why buy it anyway: homes on this street have gone up in value. We’d need about $2,400 a year to cover the gap."
					ctaLabel="Text Dana a question"
				/>
			</div>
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
	/* The canvas board is 1280 wide (80px margins); at narrower widths it wraps to two. */
	.layout {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 3.5rem;
		align-items: start;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.phone {
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
</style>

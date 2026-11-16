<script>
	/** Canvas artboard 04 — Charts and property cards · photo or map. Same data as the canvas. */
	import ChartCard from '#lib/components/ChartCard/ChartCard.svelte';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';

	/** The canvas's seeded random walk for each period. */
	function series(seed, n, drift) {
		let v = 100;
		let x = seed;
		const out = [];
		for (let i = 0; i < n; i++) {
			x = (x * 9301 + 49297) % 233280;
			v += drift + (x / 233280 - 0.5) * 3.2;
			out.push(v);
		}
		return out;
	}
	const periods = {
		'1M': [7, -0.45, '1.8%'],
		'3M': [11, -0.2, '0.9%'],
		'1Y': [23, 0.35, '3.1%'],
		'5Y': [5, 0.6, '28.4%'],
		ALL: [3, 0.7, '61.0%']
	};
	let period = $state('1Y');
	const chart = $derived.by(() => {
		const [seed, drift, pct] = periods[period];
		const up = drift > 0;
		return {
			up,
			points: series(seed, 40, drift),
			change: `${up ? '+' : '−'}${pct} · ${period}`,
			label: `Median rent, ${period}, ${up ? 'up' : 'down'} ${pct}`
		};
	});

	let mesaView = $state('photo');
	let indyView = $state('map');
</script>

<section class="board">
	<p class="board__no">04 · Charts and property cards · photo or map</p>

	<div class="layout">
		<div class="column">
			<h2>Chart</h2>
			<div class="phone">
				<ChartCard
					name="Phoenix"
					subtitle="Median rent · $2,140"
					changeLabel={chart.change}
					changeDirection={chart.up ? 'up' : 'down'}
					chartLabel={chart.label}
					points={chart.points}
					ranges={Object.keys(periods).map((id) => ({ id, label: id }))}
					activeRange={period}
					onrangechange={(id) => (period = id)}
					followLabel="Follow PHX"
					briefLabel="Get the PHX brief"
					stats={[
						{ label: 'Median price', value: '$438,000' },
						{ label: 'Days on market', value: '52' },
						{ label: 'Members', value: '12,418' }
					]}
					caption="Member leases, county records · Oct 31, 2026"
				/>
				<div class="phone__nav">
					<TabBar
						active="map"
						tabs={[
							{ id: 'today', icon: 'today', label: 'Today' },
							{ id: 'podcasts', icon: 'podcasts', label: 'Podcasts' },
							{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
							{ id: 'map', icon: 'pin', label: 'Map' },
							{ id: 'you', icon: 'account', label: 'You' }
						]}
					/>
				</div>
			</div>
		</div>

		<div class="column">
			<h2>Property cards</h2>
			<div class="cards">
				<PropertyCard
					cityLabel="PHX"
					image="/design/homes/mesa-ranch.svg"
					imageAlt="Single-story ranch house with a garage and desert plants"
					near="6 min to Loop 202"
					bind:view={mesaView}
					price={412500}
					originalPrice={425000}
					specs="3 bd · 2 ba · 1,480 sq ft · Mesa, AZ"
					rent={2450}
					costs={2646}
					cashFlow={-196}
					caption="Costs you about $196 a month after repairs."
					date="Nov 5, 2026"
				/>
				<PropertyCard
					cityLabel="IND"
					image="/design/homes/indy-duplex.svg"
					imageAlt="Two-story side-by-side duplex with trees"
					near="4 min to I-65"
					bind:view={indyView}
					price={238000}
					specs="Duplex · 2 × 2 bd · Indianapolis, IN"
					rent={2300}
					costs={1808}
					cashFlow={492}
					caption="Puts about $492 a month in your pocket."
					date="Nov 5, 2026"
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
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 24.375rem) minmax(0, 1fr);
		gap: 5rem;
		align-items: start;
	}
	@media (max-width: 64rem) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	/* A 390 × 844 phone screen, as drawn on the canvas. */
	.phone {
		position: relative;
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.phone__nav {
		position: absolute;
		left: 50%;
		bottom: 1.5rem;
		transform: translateX(-50%);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 2rem;
		align-items: start;
	}
</style>

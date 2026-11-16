<script>
	/** Canvas artboard 03 — Fields, sliders, calendar, toggles. Same content and state as the canvas. */
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import RangeSlider from '#lib/components/RangeSlider/RangeSlider.svelte';
	import Stepper from '#lib/components/Stepper/Stepper.svelte';
	import Calendar from '#lib/components/Calendar/Calendar.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';

	// Fields
	let search = $state('');
	let price = $state('$412,500');
	let rent = $state('');
	let rate = $state('19');
	const rateError = $derived.by(() => {
		const n = parseFloat(rate);
		return rate !== '' && (n < 1 || n > 15) ? 'Enter a rate between 1% and 15%.' : '';
	});
	let propertyType = $state('Duplex');
	const propertyTypes = ['Single-family', 'Duplex', 'Triplex', 'Fourplex', 'Short-term rental'];

	// Sliders
	let measure = $state('price');
	let low = $state(5);
	let high = $state(28);
	const priceBars = Array.from({ length: 40 }, (_, i) =>
		Math.round(10 + 84 * Math.exp(-((i - 14) ** 2) / 70) + ((i * 37) % 9))
	);
	const cashBars = Array.from({ length: 40 }, (_, i) =>
		Math.round(8 + 80 * Math.exp(-((i - 9) ** 2) / 40) + ((i * 53) % 11))
	);
	const format = (i) => {
		if (measure === 'price') return `$${50 + i * 20}k${i === 39 ? '+' : ''}`;
		const v = -500 + i * 50;
		return `${v < 0 ? '−$' : '$'}${Math.abs(v)}${i === 39 ? '+' : ''}/mo`;
	};
	let counts = $state({ Bedrooms: 0, Bathrooms: 0, Units: 2 });

	// Calendar — today is Nov 10, 2026; Nov 17 – Nov 24 picked.
	const today = '2026-11-10';
	let start = $state('2026-11-17');
	let end = $state('2026-11-24');
	let dateMode = $state('dates');
	let flex = $state('exact');
	const pad = (n) => String(n).padStart(2, '0');
	const nice = (k) => {
		const [y, m, d] = k.split('-').map(Number);
		return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	};
	const months = $derived(
		[
			[2026, 10],
			[2026, 11]
		].map(([y, m]) => {
			const cells = Array.from({ length: new Date(y, m, 1).getDay() }, () => null);
			for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
				const key = `${y}-${pad(m + 1)}-${pad(d)}`;
				let state = 'default';
				if (key < today) state = 'disabled';
				else if (start && end && key === start) state = 'start';
				else if (start && end && key === end) state = 'end';
				else if (key === start || key === end) state = 'edge';
				else if (start && end && key > start && key < end) state = 'range';
				cells.push({
					key,
					day: d,
					state,
					label: new Date(y, m, d).toLocaleDateString('en-US', {
						weekday: 'long',
						month: 'long',
						day: 'numeric'
					})
				});
			}
			while (cells.length % 7) cells.push(null);
			return {
				label: new Date(y, m, 1).toLocaleString('en-US', { month: 'long' }) + ' ' + y,
				weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
				weeks: Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
			};
		})
	);
	const rangeLabel = $derived(
		start && end
			? `${nice(start)} – ${nice(end)}`
			: start
				? `${nice(start)} – pick an end date`
				: 'Pick a start date'
	);
	function pickDay(key) {
		if (!start || end) {
			start = key;
			end = '';
		} else if (key > start) end = key;
		else start = key;
	}

	// Toggles
	let alerts = $state(true);
	let push = $state(true);
	let weekly = $state(true);
	let cut5 = $state(true);
	let underMax = $state(false);
</script>

<section class="board">
	<p class="board__no">03 · Fields, sliders, calendar, toggles</p>

	<div class="pair">
		<div class="column">
			<h2>Fields</h2>
			<span class="note">Enter moves to the next field.</span>
			<Input kind="search" placeholder="Search markets or people" bind:value={search} />
			<Input label="Purchase price" inputmode="decimal" bind:value={price} />
			<Input label="Monthly rent" inputmode="decimal" bind:value={rent} />
			<Input label="Interest rate (%)" inputmode="decimal" bind:value={rate} error={rateError} />
			<Select label="Property type" options={propertyTypes} bind:value={propertyType} />
		</div>

		<div class="column column--wide">
			<h2>Sliders</h2>
			<SegmentedControl
				label="Measure"
				options={[
					{ id: 'price', label: 'Price' },
					{ id: 'cash', label: 'Cash flow' }
				]}
				active={measure}
				onchange={(id) => (measure = id)}
			/>
			<RangeSlider
				bars={measure === 'price' ? priceBars : cashBars}
				min={0}
				max={39}
				bind:low
				bind:high
				{format}
			/>
			<div class="steppers">
				{#each Object.keys(counts) as label (label)}
					<Stepper
						{label}
						value={counts[label] === 0 ? 'Any' : `${counts[label]}+`}
						onchange={(n) => (counts[label] = n)}
					/>
				{/each}
			</div>
		</div>
	</div>

	<h2>Calendar · one piece</h2>
	<div class="wide">
		<Calendar
			{months}
			bind:mode={dateMode}
			quickRanges={[
				{ id: 'exact', label: 'Exact dates' },
				{ id: '1', label: '± 1 day' },
				{ id: '3', label: '± 3 days' },
				{ id: '7', label: '± 7 days' }
			]}
			activeQuickRange={flex}
			{rangeLabel}
			onquickrange={(id) => (flex = id)}
			onday={pickDay}
		/>
	</div>

	<h2>Toggles</h2>
	<div class="toggles">
		<div class="toggles__master">
			<Toggle
				prominent
				title="Price-cut alerts"
				subtitle="When a home in your markets drops."
				bind:checked={alerts}
			/>
		</div>
		<div class="toggles__group" class:toggles__group--off={!alerts}>
			<div class="toggles__row">
				<Toggle
					title="Push"
					subtitle="Right away, on your phone."
					disabled={!alerts}
					bind:checked={push}
				/>
			</div>
			<div class="toggles__row">
				<Toggle
					title="Weekly email"
					subtitle="One summary, Sunday morning."
					recommended
					disabled={!alerts}
					bind:checked={weekly}
				>
					<Checkbox
						label="Price cuts of 5% or more"
						disabled={!alerts || !weekly}
						bind:checked={cut5}
					/>
					<Checkbox
						label="New listings under my max"
						disabled={!alerts || !weekly}
						bind:checked={underMax}
					/>
				</Toggle>
			</div>
		</div>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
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
	.note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
		gap: 5rem;
		width: 100%;
		align-items: start;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.column h2 {
		margin: 3rem 0 0.5rem;
	}
	.column--wide {
		gap: 1.5rem;
	}
	.column--wide h2 {
		margin-bottom: 0;
	}
	.steppers {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
		padding-top: 0.5rem;
	}

	.wide {
		width: 100%;
	}

	/* A card inside a card: the inner radius is the outer radius minus the inset (8px). */
	.toggles {
		width: 100%;
		max-width: 40rem;
		box-sizing: border-box;
		padding: 0.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.toggles__master {
		padding: 1rem 1.5rem 1.25rem;
	}
	.toggles__group {
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		transition: opacity 0.12s ease-out;
	}
	.toggles__group--off {
		opacity: var(--rt-disabled-opacity);
	}
	.toggles__row {
		padding: 1.5rem;
	}
	.toggles__row + .toggles__row {
		border-top: 1px solid var(--rt-line);
	}
</style>

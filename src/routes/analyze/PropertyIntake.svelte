<script>
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import {
		cleanNumber,
		MORTGAGE_TERMS,
		DEFAULT_TERM
	} from '#lib/components/Calculator/cashFlow.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		isSample,
		canSave,
		SIGN_UP_HREF,
		savedLabel,
		SAMPLE_DEAL
	} from '#lib/calculators/savedProperties.js';
	import { useClerkContext } from 'svelte-clerk';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';
	import { LENDING_NOTICE } from '#lib/companies.js';
	import { onMount } from 'svelte';

	let { property = $bindable(null), saved = [], onsave } = $props();

	const PICK = 'Pick one to fill the form';
	const ctx = useClerkContext();
	let mounted = $state(false);
	// A free account is what saves properties. Running the calculators needs none.
	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	let picked = $state(PICK);
	const savedOptions = $derived(saved.map(savedLabel));

	onMount(() => {
		mounted = true;
	});

	function pick(label) {
		const p = saved.find((s) => savedLabel(s) === label);
		if (p) load(p);
	}

	const NUMBERS = ['price', 'rent', 'down', 'rate', 'tax', 'ins'];

	const termLabel = (y) => `${y} years`;
	const termOptions = MORTGAGE_TERMS.map(termLabel);

	const fresh = () => ({
		address: '',
		price: '',
		rent: '',
		down: '25',
		rate: '',
		term: String(DEFAULT_TERM),
		tax: '',
		ins: '',
		rentSource: 'mine',
		details: null
	});

	const ready = (p) => ({ ...fresh(), ...p });

	let draft = $state(property ? ready(property) : fresh());
	let term = $state(termLabel(property?.term || DEFAULT_TERM));
	let addressBox = $state();
	let looking = $state(false);
	let lookupNote = $state('');
	let lastSaved = $state('');

	const LOOKUP_WAIT = 8000;
	const money = (v) => formatValue(Number(v) || 0, 'money');

	const cleaned = $derived({
		...draft,
		term: String(parseInt(term, 10) || DEFAULT_TERM),
		...Object.fromEntries(NUMBERS.map((k) => [k, cleanNumber(draft[k] ?? '')]))
	});
	const started = $derived(
		draft.address.trim() !== '' || NUMBERS.some((k) => k !== 'down' && cleaned[k] !== '')
	);
	const isSaved = $derived(lastSaved !== '' && lastSaved === JSON.stringify(cleaned));

	$effect(() => {
		property = started ? { ...cleaned } : null;
	});

	function load(p) {
		draft = ready(p);
		term = termLabel(draft.term);
		lookupNote = '';
		lastSaved = JSON.stringify({ ...fresh(), ...p, term: String(p.term || DEFAULT_TERM) });
	}

	function trySample() {
		load(SAMPLE_DEAL);
		lastSaved = '';
	}

	const sample = $derived(isSample(draft));

	function startOver() {
		draft = fresh();
		term = termLabel(DEFAULT_TERM);
		lookupNote = '';
		lastSaved = '';
		picked = PICK;
	}

	async function estimate() {
		if (looking) return;
		if (!draft.address.trim()) {
			lookupNote = 'Type the property address above first, then tap Estimate my rent.';
			addressBox?.querySelector('input')?.focus();
			return;
		}
		looking = true;
		lookupNote = '';
		try {
			const found = await Promise.race([
				lookupProperty(draft.address),
				new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), LOOKUP_WAIT))
			]);
			draft.details = {
				bedrooms: found.bedrooms,
				bathrooms: found.bathrooms,
				squareFeet: found.squareFeet,
				propertyType: found.propertyType,
				imageUrl: found.imageUrl
			};
			if (found.rentEstimate) {
				draft.rent = String(Math.round(found.rentEstimate));
				draft.rentSource = 'estimate';
			}
			if (found.price && !draft.price) draft.price = String(Math.round(found.price));
			lookupNote = found.rentEstimate
				? `We estimated ${money(found.rentEstimate)} a month from similar rentals nearby. Change it if you know better.`
				: 'We found the property but no rent estimate yet. Enter your best guess.';
		} catch {
			lookupNote = 'We couldn’t look it up right now. Enter your best guess and change it later.';
		} finally {
			looking = false;
		}
	}

	function save() {
		if (!draft.address.trim()) return;
		onsave?.({ ...cleaned });
		lastSaved = JSON.stringify(cleaned);
	}
</script>

<section class="intake" aria-labelledby="intake-title">
	<div class="intake__head">
		<span class="intake__badge"><Icon name="home" size={22} stroke={1.75} /></span>
		<div class="intake__words">
			<h2 id="intake-title">Got a property? Let’s analyze.</h2>
			<p>Fill in what you know. Every calculator below uses these numbers.</p>
		</div>
		{#if started}
			<Button variant="link" onclick={startOver}>Clear</Button>
		{:else}
			<div class="intake__try">
				<Button variant="tint" size="small" onclick={trySample}>
					<Icon name="play" size={16} /> Try a sample deal
				</Button>
			</div>
		{/if}
	</div>

	<div class="intake__saved">
		{#if member}
			{#if saved.length}
				<div class="intake__picker">
					<Select
						label="Your properties ({saved.length})"
						options={savedOptions}
						bind:value={picked}
						onchange={pick}
					/>
				</div>
			{:else}
				<span>Properties you save show up here, ready to run again.</span>
			{/if}
		{:else}
			<Button variant="tint" size="small" href={SIGN_UP_HREF}>Create a free account</Button>
			<span>It’s free to save properties and pull them up again on any device.</span>
		{/if}
	</div>

	<form
		class="intake__form"
		onsubmit={(e) => {
			e.preventDefault();
			save();
		}}
	>
		<fieldset class="intake__row">
			<legend><span>1</span>The property</legend>
			<div class="intake__fields">
				<div class="intake__wide" bind:this={addressBox}>
					<Input
						label="Property address"
						placeholder="1420 W 65th St, Cleveland, OH 44102"
						bind:value={draft.address}
					/>
				</div>
				<div class="intake__price">
					<Input
						label="Purchase price ($)"
						placeholder="180,000"
						bind:value={draft.price}
						inputmode="decimal"
					/>
				</div>
			</div>
		</fieldset>

		<fieldset class="intake__row">
			<legend><span>2</span>The rent</legend>
			<div class="intake__fields">
				<div class="intake__rent">
					<Input
						label="Rent ($/mo)"
						placeholder="1,600"
						bind:value={draft.rent}
						inputmode="decimal"
					/>
				</div>
				<div class="intake__help" class:intake__help--found={!!lookupNote}>
					<span class="intake__help-icon"><Icon name="help" size={20} /></span>
					<p>
						{lookupNote ||
							'Not sure what it rents for? We’ll estimate it from similar rentals nearby.'}
					</p>
					<Button variant="tint" size="compact" disabled={looking} onclick={estimate}>
						<Icon name="search" size={16} />
						{looking ? 'Looking it up…' : 'Estimate my rent'}
					</Button>
				</div>
			</div>
		</fieldset>

		<fieldset class="intake__row">
			<legend><span>3</span>The loan</legend>
			<div class="intake__fields">
				<Input label="Down (%)" placeholder="25" bind:value={draft.down} inputmode="decimal" />
				<Input label="Rate (%)" placeholder="7" bind:value={draft.rate} inputmode="decimal" />
				<Select label="Loan term" options={termOptions} bind:value={term} />
				<p class="intake__hint">
					Want to speak with a loan officer?
					<a href={loanOfficer.href} target="_blank" rel="noopener">The One Brokerage</a>
					<small>{LENDING_NOTICE}</small>
				</p>
			</div>
		</fieldset>

		<fieldset class="intake__row">
			<legend><span>4</span>Expenses</legend>
			<div class="intake__fields">
				<Input label="Tax ($/mo)" placeholder="250" bind:value={draft.tax} inputmode="decimal" />
				<Input
					label="Insurance ($/mo)"
					placeholder="120"
					bind:value={draft.ins}
					inputmode="decimal"
				/>
				<p class="intake__hint intake__hint--wide">
					Not sure? Leave them blank and we’ll estimate them.
				</p>
			</div>
		</fieldset>

		<div class="intake__foot">
			{#if sample}
				<span class="intake__sample">
					This is a sample deal. Open any calculator below to see it run, change any number, or
					Clear to start your own.
				</span>
			{:else if isSaved}
				<span class="intake__done"><Icon name="check" size={18} /> Saved</span>
			{:else if member}
				<Button variant="primary" type="submit" disabled={!draft.address.trim()}
					>Save this property</Button
				>
			{:else}
				<Button variant="primary" href={SIGN_UP_HREF}>Sign up free to save</Button>
			{/if}
		</div>
	</form>
</section>

<style>
	.intake {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.25rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen-tint), var(--rt-paper);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-blue) 25%, transparent);
	}
	.intake__head {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.intake__badge {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.intake__words {
		flex: 1;
		min-width: 0;
	}
	.intake__words h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.intake__words p,
	.intake__saved span {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.intake__saved {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
	}
	.intake :global(.rt-input__field:not(:focus-within)),
	.intake :global(.rt-select__field:not(.rt-select__field--open):not(:focus-visible)) {
		border-color: color-mix(in srgb, var(--rt-ink-2) 40%, var(--rt-line));
	}
	.intake__picker {
		flex: 1;
		max-width: 32rem;
		min-width: 0;
	}
	.intake__form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.intake__row {
		display: grid;
		grid-template-columns: 10rem minmax(0, 1fr);
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.intake__row legend {
		float: left;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0;
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.intake__row legend span {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
	}
	.intake__fields {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-items: center;
		gap: 0.75rem;
	}
	.intake__wide {
		grid-column: span 3;
	}
	.intake__rent,
	.intake__price,
	.intake__fields > .intake__wide:first-child {
		grid-column: span 2;
	}
	.intake__price :global(.rt-input__field:not(:focus-within)) {
		border-color: var(--rt-blue);
		box-shadow: 0 0 0 1px var(--rt-blue);
	}
	.intake__price :global(.rt-input__label) {
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.intake__price :global(input) {
		font-weight: var(--rt-title-weight);
	}
	.intake__help {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-blue) 35%, transparent);
	}
	.intake__help p {
		flex: 1;
		min-width: 12rem;
		margin: 0;
		color: var(--rt-ink);
	}
	.intake__help--found p {
		color: var(--rt-blue-text);
	}
	.intake__help-icon {
		display: flex;
		color: var(--rt-blue-text);
	}
	.intake__hint {
		grid-column: span 2;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.intake__fields > .intake__hint:nth-child(4) {
		grid-column: span 1;
	}
	.intake__hint a {
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.intake__hint small {
		display: block;
		font-size: inherit;
	}
	.intake__hint--found {
		color: var(--rt-blue-text);
	}
	.intake__foot {
		display: flex;
		justify-content: flex-end;
		min-height: 3rem;
		align-items: center;
	}
	.intake__sample {
		flex: 1;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.intake__done {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: var(--rt-title-weight);
		color: var(--rt-up);
	}
	@media (max-width: 899px) {
		.intake__row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}
	}
	@media (max-width: 767px) {
		.intake {
			padding: 1rem;
		}
		.intake__fields {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.intake__wide,
		.intake__hint,
		.intake__fields > .intake__hint:nth-child(4) {
			grid-column: span 2;
		}
		.intake__foot :global(.rt-button) {
			width: 100%;
		}
		.intake__head {
			flex-wrap: wrap;
		}
		.intake__try {
			flex-basis: 100%;
		}
	}
</style>

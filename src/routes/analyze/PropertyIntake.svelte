<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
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
	import { loanOfficer } from '#lib/calculators/helpLinks.js';
	import { LENDING_NOTICE } from '#lib/companies.js';

	let { property = $bindable(null), saved = [], onsave, onrun } = $props();

	const PICK = 'Pick one to fill the form';
	const NUMBERS = ['price', 'rent', 'down', 'rate', 'tax', 'ins'];
	const LOOKUP_WAIT_MS = 8000;
	const termLabel = (years) => `${years} years`;
	const termOptions = MORTGAGE_TERMS.map(termLabel);
	const money = (value) => formatValue(Number(value) || 0, 'money');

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

	const context = useClerkContext();
	let mounted = $state(false);
	let picked = $state(PICK);
	let draft = $state(property ? ready(property) : fresh());
	let term = $state(termLabel(property?.term || DEFAULT_TERM));
	let addressBox = $state();
	let looking = $state(false);
	let lookupNote = $state('');
	let lastSaved = $state('');

	const member = $derived(mounted && canSave(!!context.auth.userId));
	const savedOptions = $derived(saved.map(savedLabel));
	const cleaned = $derived({
		...draft,
		term: String(parseInt(term, 10) || DEFAULT_TERM),
		...Object.fromEntries(NUMBERS.map((key) => [key, cleanNumber(draft[key] ?? '')]))
	});
	const started = $derived(
		draft.address.trim() !== '' || NUMBERS.some((key) => key !== 'down' && cleaned[key] !== '')
	);
	const runnable = $derived(Number(cleaned.price) > 0 && Number(cleaned.rent) > 0);
	const isSaved = $derived(lastSaved !== '' && lastSaved === JSON.stringify(cleaned));
	const sample = $derived(isSample(draft));

	onMount(() => {
		mounted = true;
	});

	$effect(() => {
		property = started ? { ...cleaned } : null;
	});

	function load(p) {
		draft = ready(p);
		term = termLabel(draft.term);
		lookupNote = '';
		lastSaved = JSON.stringify({ ...fresh(), ...p, term: String(p.term || DEFAULT_TERM) });
	}

	function pick(label) {
		const found = saved.find((p) => savedLabel(p) === label);
		if (found) load(found);
	}

	function trySample() {
		load(SAMPLE_DEAL);
		lastSaved = '';
	}

	export function clear() {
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
				new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), LOOKUP_WAIT_MS))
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

<Surface as="section" aria-labelledby="intake-title">
	<div class="intake">
		<div class="intake__head">
			<span class="intake__badge"><Icon name="home" size={22} stroke={1.75} /></span>
			<div class="intake__words">
				<h2 id="intake-title">Got a property? Let’s analyze.</h2>
				<p>Fill in what you know, then run the numbers.</p>
			</div>
			{#if started}
				<Button variant="link" onclick={clear}>Clear</Button>
			{:else}
				<Button variant="tint" size="small" onclick={trySample}>
					<Icon name="play" size={16} /> Try a sample deal
				</Button>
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
					<p class="intake__note">Properties you save show up here, ready to run again.</p>
				{/if}
			{:else}
				<Button variant="tint" size="small" href={SIGN_UP_HREF}>Create a free account</Button>
				<p class="intake__note">
					It’s free to save properties and pull them up again on any device.
				</p>
			{/if}
		</div>

		<form
			class="intake__form"
			onsubmit={(event) => {
				event.preventDefault();
				if (runnable) onrun?.({ ...cleaned });
			}}
		>
			<fieldset class="intake__row">
				<legend><SectionHead title="1 · The property" level={3} size="body" /></legend>
				<div class="intake__fields">
					<div class="intake__wide" bind:this={addressBox}>
						<Input
							label="Property address"
							placeholder="1420 W 65th St, Cleveland, OH 44102"
							bind:value={draft.address}
						/>
					</div>
					<Input
						label="Purchase price ($)"
						placeholder="180,000"
						bind:value={draft.price}
						inputmode="decimal"
					/>
				</div>
			</fieldset>

			<fieldset class="intake__row">
				<legend><SectionHead title="2 · The rent" level={3} size="body" /></legend>
				<div class="intake__fields">
					<Input
						label="Rent ($/mo)"
						placeholder="1,600"
						bind:value={draft.rent}
						inputmode="decimal"
					/>
					<div class="intake__help">
						<p class="intake__note" aria-live="polite">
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
				<legend><SectionHead title="3 · The loan" level={3} size="body" /></legend>
				<div class="intake__fields">
					<Input label="Down (%)" placeholder="25" bind:value={draft.down} inputmode="decimal" />
					<Input label="Rate (%)" placeholder="7" bind:value={draft.rate} inputmode="decimal" />
					<Select label="Loan term" options={termOptions} bind:value={term} />
					<p class="intake__note intake__wide">
						Want to speak with a loan officer?
						<a href={loanOfficer.href} target="_blank" rel="noopener">The One Brokerage</a>
						<small>{LENDING_NOTICE}</small>
					</p>
				</div>
			</fieldset>

			<fieldset class="intake__row">
				<legend><SectionHead title="4 · Expenses" level={3} size="body" /></legend>
				<div class="intake__fields">
					<Input label="Tax ($/mo)" placeholder="250" bind:value={draft.tax} inputmode="decimal" />
					<Input
						label="Insurance ($/mo)"
						placeholder="120"
						bind:value={draft.ins}
						inputmode="decimal"
					/>
					<p class="intake__note intake__wide">
						Not sure? Leave them blank and we’ll estimate them.
					</p>
				</div>
			</fieldset>

			<div class="intake__foot">
				<Button variant="primary" type="submit" disabled={!runnable}>Run the numbers</Button>
				{#if sample}
					<p class="intake__note">
						This is a sample deal. Change any number, or Clear to start yours.
					</p>
				{:else if isSaved}
					<p class="intake__note"><Icon name="check" size={18} /> Saved</p>
				{:else if member}
					<Button variant="outline" disabled={!draft.address.trim()} onclick={save}>
						Save this property
					</Button>
				{:else}
					<Button variant="outline" href={SIGN_UP_HREF}>Sign up free to save</Button>
				{/if}
			</div>
		</form>
	</div>
</Surface>

<style>
	.intake {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.intake__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.intake__badge {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-8);
		height: var(--rt-space-8);
		border-radius: var(--rt-radius-card);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.intake__words {
		flex: 1 1 12rem;
		min-width: 0;
	}
	.intake__words h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.intake__words p,
	.intake__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.intake__note a {
		color: inherit;
	}
	.intake__saved {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.intake__picker {
		width: 100%;
	}
	.intake__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.intake__row {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.intake__row legend {
		padding: 0;
		margin-bottom: var(--rt-space-3);
	}
	.intake__fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--rt-space-4);
		align-items: start;
	}
	.intake__wide {
		grid-column: 1 / -1;
	}
	.intake__help {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.intake__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
</style>

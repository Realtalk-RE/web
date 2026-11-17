<script>
	import Button from '../Button/Button.svelte';
	import Input from '../Input/Input.svelte';
	import Select from '../Select/Select.svelte';

	let { onlookup, onsave, oncancel } = $props();

	const PROPERTY_TYPES = ['Single Family', 'Condo', 'Townhouse', 'Multi-Family', 'Manufactured', 'Land'];
	const numberFields = [
		{ key: 'price', label: 'Price ($)' },
		{ key: 'rent', label: 'Rent ($/mo)' },
		{ key: 'bedrooms', label: 'Beds' },
		{ key: 'bathrooms', label: 'Baths' },
		{ key: 'squareFeet', label: 'Sq ft' }
	];

	let query = $state('');
	let found = $state(null);
	let fields = $state(emptyFields());
	let step = $state('');
	let error = $state('');

	const busy = $derived(step !== '');
	const canSave = $derived(!!found && !busy && Number(fields.price) > 0 && !!fields.propertyType);

	function emptyFields() {
		return { price: '', rent: '', bedrooms: '', bathrooms: '', squareFeet: '', propertyType: '' };
	}

	function asText(value) {
		return value ? String(value) : '';
	}

	function wholeNumber(text) {
		return Math.max(0, Math.round(Number(String(text).replace(/[^0-9.]/g, '')) || 0));
	}

	async function lookUp() {
		if (!query.trim() || busy) return;
		step = 'looking';
		error = '';
		try {
			found = await onlookup?.(query.trim());
			fields = {
				price: asText(found.price),
				rent: asText(found.rentEstimate),
				bedrooms: asText(found.bedrooms),
				bathrooms: asText(found.bathrooms),
				squareFeet: asText(found.squareFeet),
				propertyType: found.propertyType || 'Single Family'
			};
		} catch (err) {
			found = null;
			error = err?.message ?? 'We couldn’t look that up.';
		} finally {
			step = '';
		}
	}

	function onQueryKeydown(event) {
		if (event.key !== 'Enter') return;
		event.preventDefault();
		event.stopPropagation();
		lookUp();
	}

	async function save() {
		if (!canSave) return;
		step = 'saving';
		error = '';
		try {
			await onsave?.({
				...found,
				price: wholeNumber(fields.price),
				rentEstimate: wholeNumber(fields.rent),
				bedrooms: wholeNumber(fields.bedrooms),
				bathrooms: Math.max(0, Number(String(fields.bathrooms).replace(/[^0-9.]/g, '')) || 0),
				squareFeet: wholeNumber(fields.squareFeet),
				propertyType: fields.propertyType,
				imageUrl: found.imageUrl ?? ''
			});
		} catch (err) {
			error = err?.message ?? 'We couldn’t add that property.';
		} finally {
			step = '';
		}
	}
</script>

<section class="rt-add-property" aria-label="Add a property">
	<div class="rt-add-property__find">
		<div class="rt-add-property__query" onkeydowncapture={onQueryKeydown}>
			<Input label="Listing link or address" bind:value={query} />
		</div>
		<Button variant="outline" size="large" shape="squircle" disabled={!query.trim() || busy} onclick={lookUp}>
			{step === 'looking' ? 'Looking…' : 'Look up'}
		</Button>
	</div>
	{#if !found}
		<p class="rt-add-property__hint">Paste a Zillow, Redfin or Realtor.com link, or type the street, city and state.</p>
	{/if}

	{#if found}
		{#if found.imageUrl}
			<img class="rt-add-property__photo" src={found.imageUrl} alt="" referrerpolicy="no-referrer" />
		{/if}
		<div class="rt-add-property__place">
			<b>{found.title}</b>
			<span>{[found.city, found.state].filter(Boolean).join(', ')}{found.listingSite ? ` · from ${found.listingSite}` : ''}</span>
		</div>

		<div class="rt-add-property__fields">
			{#each numberFields as field (field.key)}
				<Input label={field.label} inputmode="decimal" bind:value={fields[field.key]} />
			{/each}
			<Select label="Property type" options={PROPERTY_TYPES} bind:value={fields.propertyType} />
		</div>
	{/if}

	{#if error}<p class="rt-add-property__error" role="alert">{error}</p>{/if}

	<div class="rt-add-property__actions">
		<Button variant="link" onclick={() => oncancel?.()}>Back to listings</Button>
		{#if found}
			<Button variant="secondary" size="compact" disabled={!canSave} onclick={save}>
				{step === 'saving' ? 'Adding…' : 'Add property'}
			</Button>
		{/if}
	</div>
</section>

<style>
	.rt-add-property {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.rt-add-property__find {
		display: flex;
		gap: 0.5rem;
		align-items: flex-start;
	}
	.rt-add-property__query {
		flex: 1;
		min-width: 0;
	}
	.rt-add-property__hint,
	.rt-add-property__place span {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-add-property__place {
		display: flex;
		flex-direction: column;
	}
	.rt-add-property__place b {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-add-property__fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.rt-add-property__photo {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-add-property__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}
	.rt-add-property__actions {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	@media (max-width: 480px) {
		.rt-add-property__find {
			flex-direction: column;
			align-items: stretch;
		}
	}
</style>

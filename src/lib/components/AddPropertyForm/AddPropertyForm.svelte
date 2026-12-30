<script>
	import Button from '../Button/Button.svelte';
	import Input from '../Input/Input.svelte';
	import Select from '../Select/Select.svelte';
	import { zillowLink } from './zillowLink.js';

	let { onlookup, onsave, oncancel, onuploadphoto, cancelLabel = 'Back to listings', plain = false, requireZillow = false } = $props();

	const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
	const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
	const MAX_PHOTOS = 10;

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
	let link = $state('');
	let fields = $state(emptyFields());
	let step = $state('');
	let error = $state('');
	let photoInput = $state();
	let photos = $state([]);

	const busy = $derived(step !== '');
	const canAddPhoto = $derived(photos.length < MAX_PHOTOS);
	const listingLink = $derived(zillowLink(link));
	const linkProblem = $derived(
		link.trim() && !listingLink ? 'Use the link to the home’s page on zillow.com.' : ''
	);
	const canSave = $derived(
		!!found &&
			!busy &&
			Number(fields.price) > 0 &&
			!!fields.propertyType &&
			(!requireZillow || !!listingLink)
	);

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
		if (/^https?:/i.test(query.trim())) {
			error = 'Type the address instead of a link.';
			return;
		}
		step = 'looking';
		error = '';
		try {
			found = await onlookup?.(query.trim());
			photos = found.imageUrl ? [found.imageUrl] : [];
			link = zillowLink(found.listingUrl);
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

	async function choosePhotos(event) {
		const files = [...(event.currentTarget.files ?? [])].slice(0, MAX_PHOTOS - photos.length);
		event.currentTarget.value = '';
		if (!files.length || busy) return;
		if (files.some((file) => !PHOTO_TYPES.includes(file.type))) {
			error = 'Photos must be JPEG, PNG or WebP.';
			return;
		}
		if (files.some((file) => file.size > PHOTO_MAX_BYTES)) {
			error = 'Each photo must be under 10 MB.';
			return;
		}
		step = 'uploading';
		error = '';
		try {
			const urls = await Promise.all(files.map((file) => onuploadphoto(file)));
			photos = [...photos, ...urls];
		} catch (err) {
			error = err?.message ?? 'We couldn’t upload that photo.';
		} finally {
			step = '';
		}
	}

	function removePhoto(index) {
		photos = photos.filter((_, i) => i !== index);
	}

	function makeCover(index) {
		photos = [photos[index], ...photos.filter((_, i) => i !== index)];
	}

	async function save() {
		if (!canSave) return;
		step = 'saving';
		error = '';
		try {
			await onsave?.({
				...found,
				...(requireZillow ? { listingUrl: listingLink, listingSite: 'Zillow' } : {}),
				price: wholeNumber(fields.price),
				rentEstimate: wholeNumber(fields.rent),
				bedrooms: wholeNumber(fields.bedrooms),
				bathrooms: Math.max(0, Number(String(fields.bathrooms).replace(/[^0-9.]/g, '')) || 0),
				squareFeet: wholeNumber(fields.squareFeet),
				propertyType: fields.propertyType,
				imageUrl: photos[0] ?? '',
				photoUrls: photos
			});
		} catch (err) {
			error = err?.message ?? 'We couldn’t add that property.';
		} finally {
			step = '';
		}
	}
</script>

<section class="rt-add-property" class:rt-add-property--plain={plain} aria-label="Add a property">
	<div class="rt-add-property__find">
		<div class="rt-add-property__query" onkeydowncapture={onQueryKeydown}>
			<Input label="Address" bind:value={query} />
		</div>
		<Button variant="outline" size="large" shape="squircle" disabled={!query.trim() || busy} onclick={lookUp}>
			{step === 'looking' ? 'Looking…' : 'Look up'}
		</Button>
	</div>
	{#if !found}
		<p class="rt-add-property__hint">Type the street, city and state.</p>
	{/if}

	{#if found}
		{#if photos.length}
			<ul class="rt-add-property__photos" aria-label="Photos">
				{#each photos as src, index (src)}
					<li class="rt-add-property__thumb">
						<img {src} alt="Photo {index + 1}" referrerpolicy="no-referrer" />
						{#if index === 0}
							<span class="rt-add-property__cover">Cover</span>
						{:else}
							<button type="button" class="rt-add-property__cover" onclick={() => makeCover(index)}>
								Make cover
							</button>
						{/if}
						<button
							type="button"
							class="rt-add-property__remove"
							aria-label="Remove photo {index + 1}"
							onclick={() => removePhoto(index)}>×</button
						>
					</li>
				{/each}
			</ul>
		{/if}
		{#if onuploadphoto}
			<input
				bind:this={photoInput}
				class="rt-add-property__file"
				type="file"
				multiple
				accept={PHOTO_TYPES.join(',')}
				onchange={choosePhotos}
			/>
			<div class="rt-add-property__photo-actions">
				<Button variant="outline" size="compact" disabled={busy || !canAddPhoto} onclick={() => photoInput?.click()}>
					{step === 'uploading' ? 'Uploading…' : photos.length ? 'Add more photos' : 'Upload your photos'}
				</Button>
				<span class="rt-add-property__count">{photos.length} of {MAX_PHOTOS}</span>
			</div>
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
		{#if requireZillow}
			<Input label="Zillow link" type="url" inputmode="url" error={linkProblem} bind:value={link} />
			{#if !linkProblem}
				<p class="rt-add-property__hint">Homes on RealTalk need a Zillow listing. Check that this link opens yours.</p>
			{/if}
		{/if}
	{/if}

	{#if error}<p class="rt-add-property__error" role="alert">{error}</p>{/if}

	<div class="rt-add-property__actions">
		<Button variant="link" onclick={() => oncancel?.()}>{cancelLabel}</Button>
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
	.rt-add-property--plain {
		padding: 0;
		border: 0;
		background: transparent;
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
	.rt-add-property__photos {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-add-property__thumb {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-add-property__thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-add-property__cover {
		position: absolute;
		left: 0.375rem;
		bottom: 0.375rem;
		padding: 0.125rem 0.5rem;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: rgba(11, 18, 32, 0.6);
		color: var(--rt-paper);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	button.rt-add-property__cover {
		cursor: pointer;
	}
	.rt-add-property__remove {
		position: absolute;
		top: 0.375rem;
		right: 0.375rem;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: rgba(11, 18, 32, 0.6);
		color: var(--rt-paper);
		font: inherit;
		cursor: pointer;
	}
	.rt-add-property__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-add-property__file {
		display: none;
	}
	.rt-add-property__photo-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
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

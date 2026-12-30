<script>
	import Icon from '../Icon/Icon.svelte';

	let { upload, onsignin, ondone } = $props();

	const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
	const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
	const SIDES = [
		{ id: 'before', label: 'Before' },
		{ id: 'after', label: 'After' }
	];

	let inputs = $state({});
	let photos = $state({ before: '', after: '' });
	let uploading = $state({ before: false, after: false });
	let error = $state('');

	function open(side) {
		if (upload) inputs[side].click();
		else onsignin?.();
	}

	async function choose(side, event) {
		const [file] = event.currentTarget.files ?? [];
		event.currentTarget.value = '';
		if (!file) return;
		if (!PHOTO_TYPES.includes(file.type)) {
			error = 'Photos must be JPEG, PNG or WebP.';
			return;
		}
		if (file.size > PHOTO_MAX_BYTES) {
			error = 'Each photo must be under 10 MB.';
			return;
		}
		error = '';
		uploading[side] = true;
		try {
			photos[side] = await upload(file);
			if (photos.before && photos.after) ondone?.({ ...photos });
		} catch (err) {
			error = err?.message ?? 'We couldn’t upload that photo.';
		} finally {
			uploading[side] = false;
		}
	}
</script>

<div class="rt-photo-pair">
	{#each SIDES as side (side.id)}
		<div class="rt-photo-pair__side">
			<input
				bind:this={inputs[side.id]}
				class="rt-photo-pair__file"
				type="file"
				tabindex="-1"
				aria-label="{side.label} photo"
				accept={PHOTO_TYPES.join(',')}
				onchange={(event) => choose(side.id, event)}
			/>
			<button
				type="button"
				class="rt-photo-pair__slot"
				disabled={uploading[side.id]}
				onclick={() => open(side.id)}
			>
				{#if photos[side.id]}
					<img src={photos[side.id]} alt="" referrerpolicy="no-referrer" />
					<span class="rt-photo-pair__tag">{side.label}</span>
				{:else}
					<Icon name="photo" size={24} />
					<b>{side.label}</b>
					<span>{uploading[side.id] ? 'Uploading…' : 'Add a photo'}</span>
				{/if}
			</button>
		</div>
	{/each}
</div>
<p class="rt-photo-pair__note" class:rt-photo-pair__note--error={error} role={error ? 'alert' : undefined}>
	{error || (upload ? 'Add both photos and people can drag between them.' : 'Sign in to add your photos.')}
</p>

<style>
	.rt-photo-pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
		font-family: var(--rt-font-family);
	}
	.rt-photo-pair__file {
		display: none;
	}
	.rt-photo-pair__slot {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		aspect-ratio: 1;
		padding: 0;
		overflow: hidden;
		border: 1px dashed var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		cursor: pointer;
	}
	.rt-photo-pair__slot b {
		margin-top: var(--rt-space-2);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-photo-pair__slot:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-photo-pair__slot img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-photo-pair__tag {
		position: absolute;
		top: var(--rt-space-2);
		left: var(--rt-space-2);
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-photo-pair__note {
		margin: 0;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-photo-pair__note--error {
		color: var(--rt-error);
	}
</style>
